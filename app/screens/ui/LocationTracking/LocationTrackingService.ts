import BackgroundService from 'react-native-background-actions';
import Geolocation from 'react-native-geolocation-service';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import axios from 'axios';
import { API_URL } from '@env';
import SocketService from '../Socket/index';
import { GetData } from '../../AsyncStorage/AsyncStorage';

export interface LiveCoord {
    latitude: number;
    longitude: number;
    accuracy?: number;
    speed?: number;
    heading?: number;
    timestamp: number;
}

export interface BufferedPoint extends LiveCoord {
    driverId: string;
}

const BUFFER_KEY = 'loc_buffer_v2';
const TRACK_INTERVAL_MS = 10_000; // 10 soniya — battery + Mapbox quota optimal

class LocationTrackingService {
    private static instance: LocationTrackingService;
    private isTracking = false;
    private driverId: string | null = null;
    private subscribers: Set<(c: LiveCoord) => void> = new Set();
    private lastCoord: LiveCoord | null = null;
    private netUnsubscribe: (() => void) | null = null;
    private isFlushing = false;

    static getInstance(): LocationTrackingService {
        if (!LocationTrackingService.instance) {
            LocationTrackingService.instance = new LocationTrackingService();
            LocationTrackingService.instance.bindNetwork();
        }
        return LocationTrackingService.instance;
    }

    private bindNetwork() {
        if (this.netUnsubscribe) return;
        this.netUnsubscribe = NetInfo.addEventListener((state) => {
            if (state.isConnected && state.isInternetReachable !== false) {
                this.flushBuffer().catch((e) => console.warn('flushBuffer err:', e));
            }
        });
    }

    /** UI screen'lar live coord'larni eshitishi uchun */
    subscribe(cb: (c: LiveCoord) => void): () => void {
        this.subscribers.add(cb);
        if (this.lastCoord) cb(this.lastCoord);
        return () => this.subscribers.delete(cb);
    }

    getLastCoord(): LiveCoord | null {
        return this.lastCoord;
    }

    isRunning(): boolean {
        return this.isTracking;
    }

    /** Driver trip boshlaganda chaqir. Foreground service'ni ishga tushiradi. */
    async startTracking(driverId: string): Promise<void> {
        if (this.isTracking && this.driverId === driverId) return;
        if (this.isTracking) await this.stopTracking();

        this.driverId = driverId;
        this.isTracking = true;

        const options = {
            taskName: 'CaravanLocation',
            taskTitle: 'Yuk reysi davom etmoqda',
            taskDesc: 'Joylashuv yuk egasiga real vaqtda yuborilmoqda',
            taskIcon: { name: 'ic_launcher', type: 'mipmap' },
            color: '#7257FF',
            linkingURI: 'caravan://trip',
            parameters: { delay: TRACK_INTERVAL_MS },
        };

        try {
            await BackgroundService.start(this.trackingLoop, options);
        } catch (e) {
            console.warn('Foreground service start failed:', e);
            this.isTracking = false;
            this.driverId = null;
            throw e;
        }
    }

    /** Trip yakunlanganda yoki user logout qilganda chaqir. */
    async stopTracking(): Promise<void> {
        this.isTracking = false;
        this.driverId = null;
        try {
            await BackgroundService.stop();
        } catch {
            // jim
        }
    }

    /** Service ichida ishlaydigan asosiy loop. Foreground service tirik turguncha aylanadi. */
    private trackingLoop = async (parameters: any): Promise<void> => {
        const delay = parameters?.delay ?? TRACK_INTERVAL_MS;
        while (BackgroundService.isRunning() && this.isTracking) {
            try {
                const coord = await this.getOneShotCoord();
                if (coord && this.passesQualityFilter(coord)) {
                    this.lastCoord = coord;
                    this.notifySubscribers(coord);
                    await this.dispatch(coord);
                }
            } catch (err) {
                console.warn('trackingLoop tick error:', err);
            }
            await new Promise((r) => setTimeout(r, delay));
        }
    };

    private getOneShotCoord(): Promise<LiveCoord | null> {
        return new Promise((resolve) => {
            Geolocation.getCurrentPosition(
                (pos) => {
                    resolve({
                        latitude: pos.coords.latitude,
                        longitude: pos.coords.longitude,
                        accuracy: pos.coords.accuracy,
                        speed: pos.coords.speed ?? undefined,
                        heading: pos.coords.heading ?? undefined,
                        timestamp: pos.timestamp,
                    });
                },
                (err) => {
                    console.warn('getCurrentPosition err:', err.code, err.message);
                    resolve(null);
                },
                {
                    enableHighAccuracy: true,
                    timeout: 15_000,
                    maximumAge: 5_000,
                    forceRequestLocation: true,
                    showLocationDialog: false,
                },
            );
        });
    }

    /** GPS jitter va imkonsiz tezliklarni filtrlash */
    private passesQualityFilter(coord: LiveCoord): boolean {
        if (coord.accuracy && coord.accuracy > 100) return false; // 100m+ noaniq
        if (coord.speed && coord.speed > 55) return false;        // 55 m/s = 198 km/h yuk uchun imkonsiz
        if (this.lastCoord) {
            const dt = (coord.timestamp - this.lastCoord.timestamp) / 1000;
            if (dt > 0 && dt < 60) {
                const dist = haversine(this.lastCoord, coord);
                const speed = dist / dt;
                if (speed > 60) return false; // ~216 km/h
            }
        }
        return true;
    }

    private async dispatch(coord: LiveCoord): Promise<void> {
        if (!this.driverId) return;
        const net = await NetInfo.fetch();
        const socketService = SocketService.getInstance();
        const online = !!(net.isConnected && net.isInternetReachable);

        if (online && socketService.isSocketConnected()) {
            socketService.emitLocationUpdate(
                { latitude: coord.latitude, longitude: coord.longitude },
                this.driverId,
            );
        } else {
            await this.buffer(coord);
        }
    }

    private async buffer(coord: LiveCoord): Promise<void> {
        if (!this.driverId) return;
        try {
            const raw = await AsyncStorage.getItem(BUFFER_KEY);
            const list: BufferedPoint[] = raw ? JSON.parse(raw) : [];
            list.push({ ...coord, driverId: this.driverId });
            // Keep last 5000 points (~14 soat 10s tick'da) — overrun'dan himoya
            const trimmed = list.length > 5000 ? list.slice(-5000) : list;
            await AsyncStorage.setItem(BUFFER_KEY, JSON.stringify(trimmed));
        } catch (e) {
            console.warn('Buffer write failed:', e);
        }
    }

    /**
     * Internet qaytganda yoki manual chaqirilganda buffer'ni backend'ga yuborish.
     * 500'lik bo'laklar bilan yuboradi; muvaffaqiyatli yuborilgan qism tozalanadi.
     */
    async flushBuffer(): Promise<void> {
        if (this.isFlushing) return;
        this.isFlushing = true;
        try {
            const raw = await AsyncStorage.getItem(BUFFER_KEY);
            if (!raw) return;
            const list: BufferedPoint[] = JSON.parse(raw);
            if (!list.length) return;

            const token = await GetData('token');
            if (!token) return;

            const CHUNK = 500;
            let remaining = list;

            while (remaining.length > 0) {
                const chunk = remaining.slice(0, CHUNK);
                const points = chunk.map((p) => ({
                    latitude: p.latitude,
                    longitude: p.longitude,
                    timestamp: p.timestamp,
                }));
                try {
                    await axios.post(
                        `${API_URL}/api/driver/location/batch`,
                        { points },
                        { headers: { Authorization: `Bearer ${token}` }, timeout: 30_000 },
                    );
                    remaining = remaining.slice(chunk.length);
                    await AsyncStorage.setItem(BUFFER_KEY, JSON.stringify(remaining));
                } catch (e) {
                    console.warn('Batch upload failed, retain buffer:', e);
                    break; // boshqa NetInfo "online" trigger'ida qayta urinamiz
                }
            }
        } finally {
            this.isFlushing = false;
        }
    }

    async getBufferSize(): Promise<number> {
        try {
            const raw = await AsyncStorage.getItem(BUFFER_KEY);
            return raw ? (JSON.parse(raw) as BufferedPoint[]).length : 0;
        } catch {
            return 0;
        }
    }

    private notifySubscribers(coord: LiveCoord): void {
        this.subscribers.forEach((cb) => {
            try { cb(coord); } catch (e) { console.warn('subscriber cb err', e); }
        });
    }
}

// Haversine in meters
function haversine(a: LiveCoord, b: LiveCoord): number {
    const R = 6371e3;
    const toRad = (d: number) => (d * Math.PI) / 180;
    const dLat = toRad(b.latitude - a.latitude);
    const dLon = toRad(b.longitude - a.longitude);
    const lat1 = toRad(a.latitude);
    const lat2 = toRad(b.latitude);
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
}

export default LocationTrackingService;
