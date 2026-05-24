import React, { useState } from 'react';
import {
    View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, StyleSheet,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { API_URL } from '@env';
import { StoreData } from '../AsyncStorage/AsyncStorage';
import { RegisterProps } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';
import {
    Button, TextField, PhoneField, PasswordField, ScreenHeader,
} from '../../components';

const PHONE_REGEX = /^998\d{9}$/;

function validatePassword(pwd: string): { ok: boolean; reason?: string } {
    if (pwd.length < 8) return { ok: false, reason: "Kamida 8 ta belgi bo'lsin" };
    if (!/[A-Z]/.test(pwd)) return { ok: false, reason: "Kamida bitta katta harf bo'lsin" };
    if (!/[^A-Za-z0-9]/.test(pwd)) return { ok: false, reason: "Kamida bitta belgi (! @ # ...) bo'lsin" };
    return { ok: true };
}

const RegisterScreen: React.FC<RegisterProps> = ({ navigation }) => {
    const t = useTheme();

    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [passwordRep, setPasswordRep] = useState('');

    const [errFirstname, setErrFirstname] = useState<string | null>(null);
    const [errLastname, setErrLastname] = useState<string | null>(null);
    const [errPhone, setErrPhone] = useState<string | null>(null);
    const [errPassword, setErrPassword] = useState<string | null>(null);
    const [errPasswordRep, setErrPasswordRep] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const validate = (): boolean => {
        let ok = true;
        if (!firstname || /^\s*$/.test(firstname)) { setErrFirstname('Ismni kiriting'); ok = false; } else setErrFirstname(null);
        if (!lastname || /^\s*$/.test(lastname)) { setErrLastname('Familiyani kiriting'); ok = false; } else setErrLastname(null);

        if (!phone) { setErrPhone('Telefon raqamni kiriting'); ok = false; }
        else if (!PHONE_REGEX.test(phone)) { setErrPhone("Format noto'g'ri (998901234567)"); ok = false; }
        else setErrPhone(null);

        const pv = validatePassword(password);
        if (!password) { setErrPassword('Parolni kiriting'); ok = false; }
        else if (!pv.ok) { setErrPassword(pv.reason!); ok = false; }
        else setErrPassword(null);

        if (!passwordRep) { setErrPasswordRep('Parolni takrorlang'); ok = false; }
        else if (password !== passwordRep) { setErrPasswordRep('Parol mos kelmadi'); ok = false; }
        else setErrPasswordRep(null);

        return ok;
    };

    const submit = async () => {
        if (!validate()) return;
        setLoading(true);
        try {
            const postData = {
                firstname,
                lastname,
                phone: '+' + phone,
                password,
                password_rep: passwordRep,
            };
            await StoreData('user_data', JSON.stringify(postData));
            const res = await axios.post(`${API_URL}/api/auth/register/initial`, postData);
            await StoreData('user_id', res.data.user_id);
            navigation.navigate('register_second');
        } catch (error: any) {
            const msg = error?.response?.data?.message;
            if (msg === 'This phone number is already registered and active.') {
                Alert.alert('Xatolik', "Bu telefon raqami allaqachon ro'yxatdan o'tgan");
            } else if (error?.message === 'Network Error') {
                Alert.alert('Internet yo\'q', "Internet ulanishini tekshiring");
            } else {
                Alert.alert('Xatolik', msg || error?.message || "Noma'lum xatolik");
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Ro'yxatdan o'tish" onBack={() => navigation.navigate('login')} />

            <KeyboardAvoidingView
                style={{ flex: 1 }}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                <ScrollView
                    contentContainerStyle={{ padding: t.spacing.md, paddingBottom: t.spacing.xxl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.body,
                        marginBottom: t.spacing.lg,
                        lineHeight: t.typography.body * t.typography.lineHeight,
                    }}>
                        Pasportingizdagi kabi ism va familiyani kiriting
                    </Text>

                    <TextField
                        label="Ism"
                        required
                        value={firstname}
                        onChangeText={(v) => { setFirstname(v); setErrFirstname(null); }}
                        error={errFirstname}
                        placeholder="Ali"
                        autoCapitalize="words"
                        autoCorrect={false}
                    />

                    <TextField
                        label="Familiya"
                        required
                        value={lastname}
                        onChangeText={(v) => { setLastname(v); setErrLastname(null); }}
                        error={errLastname}
                        placeholder="Karimov"
                        autoCapitalize="words"
                        autoCorrect={false}
                    />

                    <PhoneField
                        label="Telefon raqam"
                        required
                        value={phone}
                        onChangeText={(v) => { setPhone(v.replace(/\D/g, '')); setErrPhone(null); }}
                        error={errPhone}
                        placeholder="998901234567"
                        hint="998 bilan boshlanadi, jami 12 raqam"
                    />

                    <PasswordField
                        label="Parol"
                        required
                        value={password}
                        onChangeText={(v) => { setPassword(v); setErrPassword(null); }}
                        error={errPassword}
                        placeholder="Yangi parol"
                        hint="8+ belgi, 1 katta harf, 1 belgi (! @ # ...)"
                    />

                    <PasswordField
                        label="Parolni takrorlang"
                        required
                        value={passwordRep}
                        onChangeText={(v) => { setPasswordRep(v); setErrPasswordRep(null); }}
                        error={errPasswordRep}
                        placeholder="Yana bir bor"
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

const styles = StyleSheet.create({});

export default RegisterScreen;
