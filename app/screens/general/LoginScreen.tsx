import React, { useState } from 'react';
import {
    View, Text, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, Alert, Pressable,
} from 'react-native';
import axios from 'axios';
import { LoginProps } from './RouterType';
import { API_URL } from '@env';
import { StoreData } from '../AsyncStorage/AsyncStorage';
import { useDispatch } from 'react-redux';
import { setCredentials } from '../../store/UserData';
import { useTheme } from '../../theme/ThemeContext';
import { Button, TextField, PasswordField, ScreenHeader } from '../../components';

const ID_REGEX = /^[0-9]{6}$/;
const PHONE_REGEX = /^998\d{9}$/;

const LoginScreen: React.FC<LoginProps> = ({ navigation }) => {
    const t = useTheme();
    const dispatch = useDispatch();

    const [value, setValue] = useState('');
    const [password, setPassword] = useState('');
    const [errorId, setErrorId] = useState<string | null>(null);
    const [errorPassword, setErrorPassword] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);
    const [forgotLoading, setForgotLoading] = useState(false);

    const validate = (): boolean => {
        let ok = true;
        if (!value) {
            setErrorId("Maydoni to'ldirish shart");
            ok = false;
        } else if (!ID_REGEX.test(value) && !PHONE_REGEX.test(value)) {
            setErrorId('ID (6 raqam) yoki +998... formatda kiriting');
            ok = false;
        } else {
            setErrorId(null);
        }

        if (!password) {
            setErrorPassword("Parolni kiriting");
            ok = false;
        } else {
            setErrorPassword(null);
        }
        return ok;
    };

    const login = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            const isId = value.length === 6;
            const res = await axios.post(`${API_URL}/api/auth/login`, {
                unique_id: isId ? value : '',
                phone: isId ? '' : '+' + value,
                password,
            });

            dispatch(setCredentials({
                token: res.data.token,
                role: res.data.role,
                user_id: res.data.user_id,
            }));
            await Promise.all([
                StoreData('user_id', res.data.user_id),
                StoreData('token', res.data.token),
                StoreData('role', res.data.role),
                StoreData('inlogin', 'true'),
                StoreData('unique_id', res.data.unique_id),
            ]);
            setValue('');
            setPassword('');
        } catch (error: any) {
            const msg = error?.response?.data?.message;
            if (msg === 'User not found') {
                Alert.alert('Xatolik', 'Foydalanuvchi topilmadi');
            } else if (msg === 'Invalid password') {
                Alert.alert('Xatolik', "Parol noto'g'ri. Tekshirib qaytadan kiring");
            } else {
                Alert.alert('Xatolik', msg || "Server bilan bog'lanishda xatolik");
            }
        } finally {
            setLoading(false);
        }
    };

    const forgotPassword = async () => {
        if (!value || !PHONE_REGEX.test(value)) {
            setErrorId('Parolni tiklash uchun telefon raqamingizni kiriting (+998...)');
            return;
        }
        setForgotLoading(true);
        try {
            await axios.post(`${API_URL}/api/auth/forgot-password`, {
                phone: '+' + value,
            });
            await StoreData('user_phone', value);
            navigation.navigate('forgot_sms_pagepassword');
        } catch (error: any) {
            const msg = error?.response?.data?.message;
            if (msg === 'User with this phone number not found') {
                Alert.alert('Xatolik', 'Bu raqamga tegishli foydalanuvchi topilmadi');
            } else {
                Alert.alert('Xatolik', msg || "Server bilan bog'lanishda xatolik");
            }
        } finally {
            setForgotLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader
                title="Kirish"
                onBack={() => navigation.navigate('home')}
            />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={{ padding: t.spacing.md, paddingBottom: t.spacing.xxl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={{
                        color: t.palette.ink,
                        fontSize: t.typography.h3,
                        fontWeight: '700',
                        marginTop: t.spacing.md,
                        marginBottom: t.spacing.xs,
                    }}>Xush kelibsiz</Text>
                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.body,
                        marginBottom: t.spacing.xl,
                        lineHeight: t.typography.body * t.typography.lineHeight,
                    }}>
                        Telefon raqam yoki sizga berilgan ID bilan kiring
                    </Text>

                    <TextField
                        label="ID yoki telefon raqam"
                        keyboardType="phone-pad"
                        autoCapitalize="none"
                        autoCorrect={false}
                        maxLength={12}
                        placeholder="998901234567 yoki 123456"
                        value={value}
                        onChangeText={(v) => { setValue(v.replace(/\D/g, '')); setErrorId(null); }}
                        error={errorId}
                        hint="6 ta raqam — ID, 12 ta raqam — telefon"
                        required
                    />

                    <PasswordField
                        label="Parol"
                        value={password}
                        onChangeText={(v) => { setPassword(v); setErrorPassword(null); }}
                        error={errorPassword}
                        placeholder="Parolingiz"
                        required
                    />

                    <Pressable
                        onPress={forgotPassword}
                        hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                        style={{ alignSelf: 'flex-start', paddingVertical: t.spacing.xs }}
                    >
                        <Text style={{
                            color: t.palette.primary,
                            fontSize: t.typography.body,
                            fontWeight: '600',
                        }}>
                            {forgotLoading ? 'Yuborilmoqda...' : 'Parolni unutdingizmi?'}
                        </Text>
                    </Pressable>
                </ScrollView>

                <View style={{
                    padding: t.spacing.md,
                    paddingBottom: t.spacing.lg,
                    borderTopWidth: 1,
                    borderTopColor: t.palette.border,
                    backgroundColor: t.palette.surface,
                }}>
                    <Button
                        title="Kirish"
                        onPress={login}
                        loading={loading}
                        size="lg"
                    />
                    <Pressable
                        onPress={() => navigation.navigate('register')}
                        style={{ alignItems: 'center', paddingTop: t.spacing.md }}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    >
                        <Text style={{ color: t.palette.inkMuted, fontSize: t.typography.body }}>
                            Akkountingiz yo'qmi?{' '}
                            <Text style={{ color: t.palette.primary, fontWeight: '700' }}>
                                Ro'yxatdan o'tish
                            </Text>
                        </Text>
                    </Pressable>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

const styles = StyleSheet.create({});

export default LoginScreen;
