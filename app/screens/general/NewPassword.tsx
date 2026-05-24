import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import axios from 'axios';
import { API_URL } from '@env';
import { NewPasswordProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { Button, PasswordField, ScreenHeader } from '../../components';

function validatePassword(pwd: string): { ok: boolean; reason?: string } {
    if (pwd.length < 8) return { ok: false, reason: "Kamida 8 ta belgi bo'lsin" };
    if (!/[A-Z]/.test(pwd)) return { ok: false, reason: "Kamida bitta katta harf bo'lsin" };
    if (!/[^A-Za-z0-9]/.test(pwd)) return { ok: false, reason: "Kamida bitta belgi (! @ # ...) bo'lsin" };
    return { ok: true };
}

const NewPassword: React.FC<NewPasswordProps> = ({ navigation }) => {
    const t = useTheme();
    const [password, setPassword] = useState('');
    const [passwordRep, setPasswordRep] = useState('');
    const [errPassword, setErrPassword] = useState<string | null>(null);
    const [errPasswordRep, setErrPasswordRep] = useState<string | null>(null);
    const [userId, setUserId] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        GetData('user_id_passwor').then((res) => { if (res) setUserId(res); });
    }, []);

    const submit = async () => {
        const pv = validatePassword(password);
        let ok = true;
        if (!password) { setErrPassword("Parolni kiriting"); ok = false; }
        else if (!pv.ok) { setErrPassword(pv.reason!); ok = false; }
        else setErrPassword(null);

        if (!passwordRep) { setErrPasswordRep("Parolni takrorlang"); ok = false; }
        else if (password !== passwordRep) { setErrPasswordRep("Parol mos kelmadi"); ok = false; }
        else setErrPasswordRep(null);

        if (!ok) return;

        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/auth/reset-password`, {
                user_id: userId,
                confirm_password: password,
                new_password: passwordRep,
            });
            Alert.alert('Tayyor', "Parol yangilandi. Kirish sahifasiga o'tamiz.", [
                { text: 'OK', onPress: () => navigation.navigate('login') },
            ]);
        } catch (error: any) {
            Alert.alert('Xatolik', error?.response?.data?.message || "Parolni yangilab bo'lmadi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Yangi parol" onBack={() => navigation.navigate('login')} />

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
                        Yangi parolingizni o'ylab toping va ikki marta kiriting
                    </Text>

                    <PasswordField
                        label="Yangi parol"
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
                    <Button title="Saqlash" size="lg" loading={loading} onPress={submit} />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default NewPassword;
