import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { API_URL } from '@env';
import { MainPhoneUpdateProps } from './RouterType';
import { StoreData, GetData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { Button, PhoneField, ScreenHeader } from '../../components';

const PHONE_REGEX = /^998\d{9}$/;

const MainPhoneUpdate: React.FC<MainPhoneUpdateProps> = ({ navigation }) => {
    const t = useTheme();
    const [phone, setPhone] = useState('');
    const [err, setErr] = useState<string | null>(null);
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [uniqueId, setUniqueId] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        GetData('user_id').then((r) => r && setUserId(r));
        GetData('unique_id').then((r) => r && setUniqueId(r));
        GetData('token').then((r) => r && setToken(r));
    }, []);

    const submit = async () => {
        if (!phone) { setErr("Telefon raqamni kiriting"); return; }
        if (!PHONE_REGEX.test(phone)) { setErr("Format noto'g'ri (998901234567)"); return; }
        setErr(null);

        setLoading(true);
        try {
            await StoreData('update_phone', phone);
            await axios.post(
                `${API_URL}/api/auth/request-update-phone`,
                { user_id: userId, unique_id: uniqueId, new_phone: '+' + phone },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            navigation.navigate('main_phone_update_sms_code');
        } catch (error: any) {
            const msg = error?.response?.data?.message;
            if (msg === 'This phone number is already registered and active.') {
                Alert.alert('Xatolik', "Bu raqam allaqachon ro'yxatdan o'tgan");
            } else {
                Alert.alert('Xatolik', msg || "Telefonni almashtirib bo'lmadi");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Telefon raqamni almashtirish" onBack={() => navigation.navigate('profile')} />

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={{ padding: t.spacing.md, paddingBottom: t.spacing.xxl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.body,
                        marginVertical: t.spacing.md,
                        lineHeight: t.typography.body * t.typography.lineHeight,
                    }}>
                        Yangi telefon raqamingizni kiriting. Bu raqamga SMS kod yuboriladi.
                    </Text>

                    <PhoneField
                        label="Yangi telefon raqam"
                        required
                        value={phone}
                        onChangeText={(v) => { setPhone(v.replace(/\D/g, '')); setErr(null); }}
                        error={err}
                        placeholder="998901234567"
                        hint="998 bilan boshlanadi, jami 12 raqam"
                    />
                </ScrollView>

                <View style={{
                    padding: t.spacing.md,
                    paddingBottom: t.spacing.lg,
                    borderTopWidth: 1,
                    borderTopColor: t.palette.border,
                    backgroundColor: t.palette.surface,
                }}>
                    <Button
                        title="Davom etish"
                        size="lg"
                        loading={loading}
                        onPress={submit}
                        rightIcon={<Feather name="arrow-right" size={20} color="#fff" />}
                    />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default MainPhoneUpdate;
