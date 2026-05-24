import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert, Pressable } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { API_URL } from '@env';
import { RegisterSecondProps } from './RouterType';
import { StoreData, GetData } from '../AsyncStorage/AsyncStorage';
import CustomDatePicker from '../ui/DatePIker/DatePIker';
import { useTheme } from '../../theme/ThemeContext';
import { Button, TextField, PhoneField, ScreenHeader } from '../../components';

type Role = 'driver' | 'cargo_owner';

const PHONE_REGEX = /^998\d{9}$/;

function formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
}

const RegisterSecondScreen: React.FC<RegisterSecondProps> = ({ navigation }) => {
    const t = useTheme();
    const [phone, setPhone] = useState('');
    const [phoneSecond, setPhoneSecond] = useState('');
    const [date, setDate] = useState<Date | null>(null);
    const [role, setRole] = useState<Role | null>(null);
    const [userId, setUserId] = useState('');

    const [errPhoneSecond, setErrPhoneSecond] = useState<string | null>(null);
    const [errDate, setErrDate] = useState<string | null>(null);
    const [errRole, setErrRole] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        GetData('user_id').then((res) => { if (res) setUserId(res); });
        GetData('user_data').then((res) => {
            if (res) try { setPhone(JSON.parse(res).phone); } catch {}
        });
    }, []);

    const submit = async () => {
        let ok = true;
        if (phoneSecond && !PHONE_REGEX.test(phoneSecond)) {
            setErrPhoneSecond("Format noto'g'ri (998901234567)");
            ok = false;
        } else setErrPhoneSecond(null);
        if (!date) { setErrDate("Tug'ilgan sanani tanlang"); ok = false; } else setErrDate(null);
        if (!role) { setErrRole("Rolingizni tanlang"); ok = false; } else setErrRole(null);
        if (!ok) return;

        setLoading(true);
        try {
            await axios.post(`${API_URL}/api/auth/register/complete`, {
                phone_2: phoneSecond ? '+' + phoneSecond : '',
                role,
                birthday: formatDate(date!),
                user_id: userId,
            });
            await StoreData('user_data_2', JSON.stringify({
                phone_2: phoneSecond ? '+' + phoneSecond : '',
                role,
                birthday: date,
                user_id: userId,
            }));
            navigation.navigate('verify_sms_screen');
        } catch (error: any) {
            Alert.alert('Xatolik', error?.response?.data?.message || "Ro'yxatdan o'tishni yakunlashda xatolik");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Ro'yxatdan o'tish (2/3)" onBack={() => navigation.navigate('register')} />

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={{ padding: t.spacing.md, paddingBottom: t.spacing.xxl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <TextField
                        label="Telefon raqam"
                        value={phone}
                        editable={false}
                        hint="Asosiy raqamingiz"
                    />

                    <PhoneField
                        label="Qo'shimcha telefon (ixtiyoriy)"
                        value={phoneSecond}
                        onChangeText={(v) => { setPhoneSecond(v.replace(/\D/g, '')); setErrPhoneSecond(null); }}
                        error={errPhoneSecond}
                        placeholder="998901234567"
                    />

                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.bodySm,
                        fontWeight: '600',
                        marginBottom: t.spacing.xs,
                    }}>Tug'ilgan sana <Text style={{ color: t.palette.danger }}>*</Text></Text>
                    <CustomDatePicker value={null} onDateChange={(d) => { setDate(d); setErrDate(null); }} />
                    {errDate ? (
                        <Text style={{ color: t.palette.danger, fontSize: t.typography.bodySm, marginTop: 4, fontWeight: '600' }}>{errDate}</Text>
                    ) : null}

                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.bodySm,
                        fontWeight: '600',
                        marginTop: t.spacing.md,
                        marginBottom: t.spacing.xs,
                    }}>Siz kimsiz? <Text style={{ color: t.palette.danger }}>*</Text></Text>
                    <View style={{ flexDirection: 'row', gap: t.spacing.sm }}>
                        <RoleCard
                            selected={role === 'driver'}
                            onPress={() => { setRole('driver'); setErrRole(null); }}
                            icon="truck"
                            title="Haydovchi"
                            desc="Yuk olib boraman"
                        />
                        <RoleCard
                            selected={role === 'cargo_owner'}
                            onPress={() => { setRole('cargo_owner'); setErrRole(null); }}
                            icon="package"
                            title="Yuk egasi"
                            desc="Yuk yuboraman"
                        />
                    </View>
                    {errRole ? (
                        <Text style={{ color: t.palette.danger, fontSize: t.typography.bodySm, marginTop: 4, fontWeight: '600' }}>{errRole}</Text>
                    ) : null}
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

function RoleCard({ selected, onPress, icon, title, desc }: { selected: boolean; onPress: () => void; icon: string; title: string; desc: string }) {
    const t = useTheme();
    return (
        <Pressable
            onPress={onPress}
            android_ripple={{ color: t.palette.primarySubtle }}
            style={{
                flex: 1,
                padding: t.spacing.md,
                borderRadius: t.radius.lg,
                borderWidth: 2,
                borderColor: selected ? t.palette.primary : t.palette.border,
                backgroundColor: selected ? t.palette.primarySubtle : t.palette.surface,
                alignItems: 'center',
            }}
        >
            <View style={{
                width: 56, height: 56, borderRadius: 28,
                backgroundColor: selected ? t.palette.primary : t.palette.primarySubtle,
                alignItems: 'center', justifyContent: 'center',
                marginBottom: t.spacing.xs,
            }}>
                <Feather name={icon as any} size={28} color={selected ? '#fff' : t.palette.primary} />
            </View>
            <Text style={{ color: t.palette.ink, fontSize: t.typography.body, fontWeight: '700' }}>{title}</Text>
            <Text style={{ color: t.palette.inkMuted, fontSize: t.typography.bodySm, marginTop: 2 }}>{desc}</Text>
        </Pressable>
    );
}

export default RegisterSecondScreen;
