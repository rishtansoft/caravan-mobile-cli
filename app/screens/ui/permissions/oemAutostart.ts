import { Alert, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { openAppSettings } from './batteryOptimization';

const SEEN_KEY = 'oem_autostart_guide_v1';

interface OEMInfo {
    brand: string;
    title: string;
    body: string;
}

function detectOEM(): OEMInfo | null {
    if (Platform.OS !== 'android') return null;
    const manufacturer = ((Platform.constants as any)?.Manufacturer || '').toString().toLowerCase();
    const brand = ((Platform.constants as any)?.Brand || '').toString().toLowerCase();
    const key = manufacturer || brand;

    if (key.includes('xiaomi') || key.includes('redmi') || key.includes('poco')) {
        return {
            brand: 'Xiaomi/Redmi',
            title: "Xiaomi/Redmi — Autostart yoqing",
            body:
                "1. Sozlamalar → Ilovalar → Caravan\n" +
                "2. 'Autostart' (Avtomatik ishga tushirish) — YOQING\n" +
                "3. 'Boshqa ruxsatlar' → 'Fonda ishlash' — RUXSAT BERING\n" +
                "4. 'Batareya tejash' → 'Cheklov yo'q' (No restrictions)\n\n" +
                "Bu bo'lmasa, telefon qulflanganida ilova o'ldiriladi va GPS yuborilmaydi.",
        };
    }
    if (key.includes('huawei') || key.includes('honor')) {
        return {
            brand: 'Huawei/Honor',
            title: 'Huawei/Honor — Avtomatik boshqaruvni o\'chiring',
            body:
                "1. Sozlamalar → Batareya → Ilovalarni ishga tushirish\n" +
                "2. Caravan → Avtomatik boshqaruvni O'CHIRING\n" +
                "3. Quyidagilarni YOQING: Avtomatik ishga tushish, Fonda ishlash\n\n" +
                "Aks holda HiOS ilovani 5-10 daqiqada o'ldiradi.",
        };
    }
    if (key.includes('oppo') || key.includes('realme')) {
        return {
            brand: 'Oppo/Realme',
            title: 'Oppo/Realme — Fonda ishlashga ruxsat',
            body:
                "1. Sozlamalar → Batareya → Caravan\n" +
                "2. 'Fonda ishlashga ruxsat' — YOQING\n" +
                "3. 'Avtomatik ishga tushirish' — YOQING\n" +
                "4. Recent (yaqinda ochilgan) ekranda Caravan kartochkasini bosib turing → qulflang\n\n" +
                "Aks holda ColorOS/RealmeUI ilovani backgrounda o'ldiradi.",
        };
    }
    if (key.includes('vivo')) {
        return {
            brand: 'Vivo',
            title: 'Vivo — High background power consumption',
            body:
                "1. iManager → App Manager → Autostart Manager → Caravan YOQING\n" +
                "2. Sozlamalar → Batareya → Background power consumption → Caravan → ALLOW\n\n" +
                "Aks holda FuntouchOS GPS'ni 10 daqiqada o'chiradi.",
        };
    }
    if (key.includes('samsung')) {
        return {
            brand: 'Samsung',
            title: 'Samsung — Battery uxlatishni o\'chiring',
            body:
                "1. Sozlamalar → Batareya → Foydalanish limitlari\n" +
                "2. 'Hech qachon uxlamaydigan ilovalar' → Caravan QO'SHING\n" +
                "3. Sozlamalar → Ilovalar → Caravan → Batareya → 'Cheklanmagan'",
        };
    }
    if (key.includes('tecno') || key.includes('infinix') || key.includes('itel')) {
        return {
            brand: 'Tecno/Infinix',
            title: 'Tecno/Infinix — Autostart va Batareya',
            body:
                "1. Sozlamalar → Battery Saver → Caravan → 'No restrictions'\n" +
                "2. Phone Master → Auto-startup → Caravan YOQING\n" +
                "3. Recent screenda Caravan ni qulflang (lock icon)",
        };
    }
    return null;
}

/**
 * Driver birinchi marta trip boshlaganda chaqir. Bir marta ko'rsatiladi.
 */
export async function showOEMAutostartGuideOnce(): Promise<void> {
    if (Platform.OS !== 'android') return;
    try {
        const seen = await AsyncStorage.getItem(SEEN_KEY);
        if (seen === '1') return;

        const oem = detectOEM();
        if (!oem) {
            await AsyncStorage.setItem(SEEN_KEY, '1');
            return;
        }

        await new Promise<void>((resolve) => {
            Alert.alert(
                oem.title,
                oem.body,
                [
                    {
                        text: 'Keyinroq',
                        style: 'cancel',
                        onPress: () => resolve(),
                    },
                    {
                        text: 'Sozlamalarni ochish',
                        onPress: async () => {
                            await openAppSettings();
                            resolve();
                        },
                    },
                ],
                { cancelable: false },
            );
        });

        await AsyncStorage.setItem(SEEN_KEY, '1');
    } catch (e) {
        console.warn('OEM guide err:', e);
    }
}

/** Settings sahifasi ochilgan paytda guide'ni qayta ko'rsatish uchun reset */
export async function resetOEMGuide(): Promise<void> {
    await AsyncStorage.removeItem(SEEN_KEY).catch(() => {});
}
