import { AppState, AppStateStatus, Platform } from 'react-native';
import io, { Socket } from 'socket.io-client';
import notifee, { AndroidImportance } from '@notifee/react-native';
import NetInfo from '@react-native-community/netinfo';
import { GetData } from '../../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';

interface LoadMessage {
    id?: string;
    // Add other load fields as necessary
}

interface SocketConfig {
    user_id: string;
    unique_id: string;
    role: string;
}

class SocketService {
    private static instance: SocketService;
    private socket: Socket | null = null;
    private userId: string | null = null;
    private uniqueId: string | null = null;
    private role: string | null = null;
    private reconnectTimer: NodeJS.Timeout | null = null;
    private listeners: Set<(data: any) => void> = new Set();
    private locationIntervalRef: NodeJS.Timeout | null = null;
    private isLocationUpdateEnabled = true;
    // External event subscribers keyed by event name
    private eventHandlers: Map<string, Set<(payload: any) => void>> = new Map();

    private constructor() {
        AppState.addEventListener('change', this.handleAppStateChange);
        NetInfo.addEventListener(this.handleConnectivityChange);
    }

    public static getInstance(): SocketService {
        if (!SocketService.instance) {
            SocketService.instance = new SocketService();
        }
        return SocketService.instance;
    }

    private handleAppStateChange = (nextAppState: AppStateStatus) => {
        if (nextAppState === 'active') {
            this.reconnectSocket();
        }
        // Background: LocationTrackingService o'z foreground service'ini ushlab turadi (trip vaqtida).
        // Socket reconnect'ni shu service ichidagi loop bajaradi.
    };

    private handleConnectivityChange = (state: any) => {
        if (state.isConnected) {
            console.log('Internet reconnected');
            this.reconnectSocket();
        } else {
            console.log('Internet disconnected');
            this.disconnectSocket();
            // Internetni qayta tiklanguncha ulanishga urinmaslik
            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.reconnectTimer = null;
            }
        }
    };

    public async initialize() {
        try {
            const userId = await GetData('user_id');
            const uniqueId = await GetData('unique_id');
            const role = await GetData('role');
            if (userId && uniqueId && role) {
                this.userId = userId;
                this.uniqueId = uniqueId;
                this.role = role;
                this.connectSocket();
            }
        } catch (error) {
            console.log('Error fetching user data:', error);
        }
    }

    stopLocationUpdates() {
        // Location updatelarni vaqtincha to'xtratish
        this.isLocationUpdateEnabled = false;
    }

    resumeLocationUpdates() {
        // Location updatelarni qayta yoqish
        this.isLocationUpdateEnabled = true;
    }

    private connectSocket() {
        if (!this.userId || !this.uniqueId || !this.role || this.socket?.connected) return;

        const socketConfig: SocketConfig = {
            user_id: this.userId,
            unique_id: this.uniqueId,
            role: this.role,
        };

        try {
            this.socket = io(API_URL, {
                query: socketConfig,
                transports: ['websocket'],
                reconnection: true,
                reconnectionAttempts: Infinity,
                reconnectionDelay: 1000,
                pingTimeout: 60000,
                pingInterval: 25000,
            });

            this.setupSocketListeners();
        } catch (error) {
            console.log('Socket initialization error:', error);
            this.scheduleReconnect();
        }
    }

    private setupSocketListeners() {
        if (!this.socket) return;

        this.socket.on('connect', () => {
            console.log('Socket connected');
            if (this.reconnectTimer) {
                clearTimeout(this.reconnectTimer);
                this.reconnectTimer = null;
            }
        });

        this.socket.on('disconnect', (reason) => {
            console.log('Socket disconnected:', reason);
            this.scheduleReconnect();
        });

        this.socket.on('connect_error', (error) => {
            console.log('Socket connection error:', error);
            this.scheduleReconnect();
        });

        this.socket.on('created_load', async (message: LoadMessage) => {
            console.log('New load received:', message);
            await this.showNotification();
        });

        // Re-attach any external subscribers (driverLocationUpdated, etc.)
        this.eventHandlers.forEach((handlers, event) => {
            handlers.forEach((h) => this.socket?.on(event, h));
        });
    }

    /**
     * Subscribe to a backend event. Returns an unsubscribe function.
     * Handler is auto-re-attached after reconnect.
     */
    public on(event: string, handler: (payload: any) => void): () => void {
        let set = this.eventHandlers.get(event);
        if (!set) {
            set = new Set();
            this.eventHandlers.set(event, set);
        }
        set.add(handler);
        this.socket?.on(event, handler);
        return () => this.off(event, handler);
    }

    public off(event: string, handler: (payload: any) => void) {
        this.eventHandlers.get(event)?.delete(handler);
        this.socket?.off(event, handler);
    }

    private scheduleReconnect() {
        if (!this.reconnectTimer) {
            this.reconnectTimer = setTimeout(async () => {
                const netState = await NetInfo.fetch();
                if (netState.isConnected) {
                    this.reconnectSocket();
                } else {
                    // Agar internet hali ham yo'q bo'lsa, qayta urinishni kechroq qiling
                    this.scheduleReconnect();
                }
            }, 10000); // 10 soniya kutish
        }
    }

    private async reconnectSocket() {
        // Avval internetni tekshirish
        const netState = await NetInfo.fetch();

        if (!netState.isConnected) {
            console.log('Internet is not available, skipping socket reconnection');
            return;
        }

        if (this.socket && !this.socket.connected) {
            try {
                await this.socket.connect();
                console.log('Socket reconnected successfully');
            } catch (error) {
                console.log('Socket reconnection failed:', error);
                this.scheduleReconnect();
            }
        }
    }

    private disconnectSocket() {
        if (this.socket) {
            this.socket.disconnect();
        }
    }

    public isSocketConnected(): boolean {
        return !!this.socket?.connected;
    }

    public async emitLocationUpdate(location: { latitude: number; longitude: number }, driverId: string) {
        if (this.socket?.connected) {
            this.socket.emit('locationUpdate', {
                latitude: location.latitude,
                longitude: location.longitude,
                driverId: driverId,
            });
            console.log('Location update:', location);
        } else {
            console.log('Socket not connected, location update failed', this.socket?.connected);
        }
    }

    public async showNotification() {
        try {
            const channelId = 'new-loads';

            if (Platform.OS === 'android') {
                await notifee.createChannel({
                    id: channelId,
                    name: 'New Loads',
                    sound: 'default',
                    importance: AndroidImportance.HIGH,
                    vibration: true,
                });
            }

            await notifee.displayNotification({
                title: 'Yangi yuk',
                body: `Yangi yuk qo'shildi`,
                android: {
                    channelId,
                    sound: 'default',
                    importance: AndroidImportance.HIGH,
                    pressAction: {
                        id: 'default',
                    },
                },
                ios: {
                    sound: 'default',
                },
            });
        } catch (error) {
            console.log('Notification error:', error);
        }
    }

    public disconnect() {
        if (this.socket) {
            this.socket.disconnect();
            this.socket = null;
        }
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
    }
}

export default SocketService;