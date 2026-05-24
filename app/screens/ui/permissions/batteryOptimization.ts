import { Alert, NativeModules, Platform } from 'react-native';

type BatteryOptimizationModule = {
    isIgnoringBatteryOptimizations(): Promise<boolean>;
    requestIgnoreBatteryOptimizations(): Promise<boolean>;
    openAppSettings(): Promise<boolean>;
};

const native = NativeModules.BatteryOptimization as BatteryOptimizationModule | undefined;

export async function isBatteryOptimized(): Promise<boolean> {
    if (Platform.OS !== 'android' || !native) return false;
    try {
        const ignoring = await native.isIgnoringBatteryOptimizations();
        return !ignoring; // true = optimized = bad
    } catch {
        return false;
    }
}

/**
 * Doze rejimini chiqarib tashlash uchun user'ga sistema dialog'ini ko'rsatadi.
 * Driver birinchi marta kirganda chaqirish kerak.
 */
export async function promptDisableBatteryOptimization(): Promise<void> {
    if (Platform.OS !== 'android' || !native) return;
    try {
        const optimized = await isBatteryOptimized();
        if (!optimized) return; // allaqachon whitelisted

        await new Promise<void>((resolve) => {
            Alert.alert(
                'Batareya tejash rejimini o\'chiring',
                "Telefon qulflanganida ham GPS jo'natilishi uchun Caravan'ga 'Cheklanmagan' (Unrestricted) batareya rejimini bering. " +
                "Bu bo'lmasa, yuk vaqtida joylashuv 15-30 daqiqada uziladi.",
                [
                    { text: 'Keyinroq', style: 'cancel', onPress: () => resolve() },
                    {
                        text: 'Sozlash',
                        onPress: async () => {
                            try { await native.requestIgnoreBatteryOptimizations(); } catch {}
                            resolve();
                        },
                    },
                ],
                { cancelable: false },
            );
        });
    } catch {
        // jim
    }
}

export async function openAppSettings(): Promise<void> {
    if (Platform.OS !== 'android' || !native) return;
    try { await native.openAppSettings(); } catch {}
}
