import React, { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import axios from 'axios';
import { API_URL } from '@env';
import { MainPhoneUpdateSmcCodeProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { ScreenHeader, OTPField } from '../../components';

const VerifySmsScreen: React.FC<MainPhoneUpdateSmcCodeProps> = ({ navigation }) => {
    const t = useTheme();
    const [code, setCode] = useState('');
    const [phone, setPhone] = useState('');
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [counter, setCounter] = useState(60);
    const [errorInput, setErrorInput] = useState(false);
    const [verifying, setVerifying] = useState(false);
    const [resending, setResending] = useState(false);

    useEffect(() => {
        GetData('update_phone').then((r) => r && setPhone(r));
        GetData('user_id').then((r) => r && setUserId(r));
        GetData('token').then((r) => r && setToken(r));
    }, []);

    useEffect(() => {
        if (counter > 0) {
            const tm = setTimeout(() => setCounter((c) => c - 1), 1000);
            return () => clearTimeout(tm);
        }
    }, [counter]);

    useEffect(() => {
        if (code.length === 4 && userId && !verifying) verify();
    }, [code, userId]);

    const verify = async () => {
        setVerifying(true);
        try {
            await axios.post(
                `${API_URL}/api/auth/verify-update-phone`,
                { user_id: userId, sms_code: code, new_phone: '+' + phone },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            navigation.navigate('profile');
        } catch (error: any) {
            const msg = error?.response?.data?.message;
            if (msg === 'Invalid or expired verification code') {
                Alert.alert('Xatolik', "SMS kod noto'g'ri yoki muddati o'tgan");
            } else {
                Alert.alert('Xatolik', msg || "Server bilan bog'lanishda xatolik");
            }
            setErrorInput(true);
            setCode('');
        } finally {
            setVerifying(false);
        }
    };

    const resend = async () => {
        if (counter > 0 || !token) return;
        setResending(true);
        try {
            await axios.post(
                `${API_URL}/api/auth/request-update-phone`,
                { user_id: userId, new_phone: '+' + phone },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setCounter(60);
            setErrorInput(false);
            setCode('');
        } catch (error: any) {
            Alert.alert('Xatolik', error?.response?.data?.message || "Qayta yuborib bo'lmadi");
        } finally {
            setResending(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Telefonni tasdiqlash" onBack={() => navigation.navigate('main_phone_update')} />

            <View style={{ flex: 1, padding: t.spacing.lg, alignItems: 'center' }}>
                <View style={{
                    width: 80, height: 80, borderRadius: 40,
                    backgroundColor: t.palette.primarySubtle,
                    alignItems: 'center', justifyContent: 'center',
                    marginTop: t.spacing.xl, marginBottom: t.spacing.lg,
                }}>
                    <Text style={{ fontSize: 36 }}>📱</Text>
                </View>

                <Text style={{
                    color: t.palette.ink,
                    fontSize: t.typography.h3,
                    fontWeight: '700',
                    textAlign: 'center',
                    marginBottom: t.spacing.xs,
                }}>SMS kod kiriting</Text>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    textAlign: 'center',
                    marginBottom: t.spacing.xl,
                    lineHeight: t.typography.body * t.typography.lineHeight,
                }}>
                    +{phone}{'\n'}raqamiga 4 xonali kod yubordik
                </Text>

                <OTPField value={code} onChange={(v) => { setCode(v); if (errorInput) setErrorInput(false); }} length={4} error={errorInput} autoFocus />

                <Pressable
                    onPress={resend}
                    disabled={counter > 0 || resending}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    style={{ marginTop: t.spacing.xl }}
                >
                    {counter > 0 ? (
                        <Text style={{ color: t.palette.inkMuted, fontSize: t.typography.body, fontWeight: '600' }}>
                            Qayta yuborish ({counter}s)
                        </Text>
                    ) : (
                        <Text style={{ color: t.palette.primary, fontSize: t.typography.body, fontWeight: '700' }}>
                            {resending ? 'Yuborilmoqda...' : 'Qayta yuborish'}
                        </Text>
                    )}
                </Pressable>
            </View>
        </View>
    );
};

export default VerifySmsScreen;
