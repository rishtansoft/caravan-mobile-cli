import { Alert, Linking, Platform } from 'react-native';
import { check, request, openSettings, PERMISSIONS, RESULTS } from 'react-native-permissions';

export type LocationPermissionResult =
    | 'granted_always'   // FINE + BACKGROUND granted
    | 'granted_foreground' // FINE granted only
    | 'denied'
    | 'blocked';

/**
 * Android-only:
 *  - Android 9 va undan past:  faqat FINE → 'granted_always'
 *  - Android 10:   FINE so'rab bo'lgach, alohida BACKGROUND so'rovi (system dialog: "Allow all the time")
 *  - Android 11+:  BACKGROUND so'rovi avtomatik **Settings sahifasiga** olib boradi
 *                 (system bevosita prompt qilmaydi; biz user'ni qo'lda chiqaramiz)
 *
 * Tartib: FINE → tushuntirish modal → BACKGROUND (Settings ochiladi)
 */
export async function ensureLocationPermissions(): Promise<LocationPermissionResult> {
    if (Platform.OS !== 'android') {
        // iOS hozircha qo'llab-quvvatlanmaydi
        return 'denied';
    }

    const fine = await checkOrRequest(PERMISSIONS.ANDROID.ACCESS_FINE_LOCATION);
    if (fine === RESULTS.BLOCKED) return 'blocked';
    if (fine !== RESULTS.GRANTED) return 'denied';

    const apiLevel = Platform.Version as number;
    if (apiLevel < 29) {
        // Android 9 va undan past — alohida background permission talab qilinmaydi
        return 'granted_always';
    }

    const bg = await check(PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION);
    if (bg === RESULTS.GRANTED) return 'granted_always';

    // Tushuntirish — chunki Android 11+ da system dialog ko'rsatmaydi, faqat Settings ochiladi
    const userAccepted = await askUserToEnableBackground();
    if (!userAccepted) return 'granted_foreground';

    if (apiLevel >= 30) {
        // Android 11+ — system prompt yo'q, user'ni qo'lda Settings'ga
        await openSettings().catch(() => {});
        // Settings'dan qaytganda holatni qayta tekshirish kerak (caller javobgar)
        const after = await check(PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION);
        return after === RESULTS.GRANTED ? 'granted_always' : 'granted_foreground';
    }

    // Android 10 — system dialog ishlaydi
    const requested = await request(PERMISSIONS.ANDROID.ACCESS_BACKGROUND_LOCATION);
    return requested === RESULTS.GRANTED ? 'granted_always' : 'granted_foreground';
}

async function checkOrRequest(perm: any): Promise<string> {
    const current = await check(perm);
    if (current === RESULTS.GRANTED || current === RESULTS.BLOCKED) return current;
    return await request(perm);
}

function askUserToEnableBackground(): Promise<boolean> {
    return new Promise((resolve) => {
        Alert.alert(
            'Doimiy joylashuv kerak',
            "Caravan reys vaqtida yuk egasiga sizning joriy joylashuvingizni real vaqtda ko'rsatadi. " +
            "Buning uchun \"Doimo ruxsat berish\" (Allow all the time) tugmasini tanlang.\n\n" +
            "Aks holda, telefon qulflanganida joylashuv yuborilmaydi.",
            [
                { text: 'Keyinroq', style: 'cancel', onPress: () => resolve(false) },
                { text: 'Sozlash', onPress: () => resolve(true) },
            ],
            { cancelable: false },
        );
    });
}

export async function openLocationSettings() {
    try {
        await openSettings();
    } catch {
        Linking.openSettings();
    }
}
