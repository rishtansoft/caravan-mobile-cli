import React, { useState, useEffect } from 'react';
import { View, Text, ScrollView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { ProfileDataUpdateProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import CustomDatePicker from '../ui/DatePIker/DatePIker';
import { useTheme } from '../../theme/ThemeContext';
import { Button, TextField, PhoneField, ScreenHeader } from '../../components';

const PHONE_REGEX = /^998\d{9}$/;

function formatDate(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

const ProfileDataUpdate: React.FC<ProfileDataUpdateProps> = ({ navigation }) => {
    const t = useTheme();
    const [name, setName] = useState('');
    const [nameLastname, setNameLastname] = useState('');
    const [phoneSecond, setPhoneSecond] = useState('');
    const [date, setDate] = useState<Date | null>(null);
    const [dateValue, setDateValue] = useState('');
    const [address, setAddress] = useState('');
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');

    const [errName, setErrName] = useState<string | null>(null);
    const [errLastname, setErrLastname] = useState<string | null>(null);
    const [errPhone, setErrPhone] = useState<string | null>(null);
    const [errDate, setErrDate] = useState<string | null>(null);
    const [errAddress, setErrAddress] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        GetData('user_id').then((r) => r && setUserId(r));
        GetData('token').then((r) => r && setToken(r));
    }, []);

    useEffect(() => {
        if (!userId || !token) return;
        axios.get(`${API_URL}/api/auth/get-profile?user_id=${userId}`, {
            headers: { Authorization: `Bearer ${token}` },
        }).then((res) => {
            setName(res.data.firstname || '');
            setNameLastname(res.data.lastname || '');
            if (res.data?.birthday) setDateValue(res.data.birthday);
            if (res.data?.phone_2) setPhoneSecond(res.data.phone_2.slice(1));
            if (res.data?.address) setAddress(res.data.address);
        });
    }, [userId, token]);

    const submit = async () => {
        let ok = true;
        if (!name || /^\s*$/.test(name)) { setErrName('Ismni kiriting'); ok = false; } else setErrName(null);
        if (!nameLastname || /^\s*$/.test(nameLastname)) { setErrLastname('Familiyani kiriting'); ok = false; } else setErrLastname(null);
        if (phoneSecond && !PHONE_REGEX.test(phoneSecond)) { setErrPhone("Format noto'g'ri"); ok = false; } else setErrPhone(null);
        if (!address || /^\s*$/.test(address)) { setErrAddress('Manzilni kiriting'); ok = false; } else setErrAddress(null);
        if (!date && !dateValue) { setErrDate("Tug'ilgan sanani tanlang"); ok = false; } else setErrDate(null);
        if (!ok) return;

        setLoading(true);
        try {
            await axios.post(
                `${API_URL}/api/auth/update-owner-profile?user_id=${userId}`,
                {
                    lastname: nameLastname,
                    firstname: name,
                    phone_2: phoneSecond ? '+' + phoneSecond : null,
                    birthday: date ? formatDate(date) : dateValue,
                    address,
                },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            navigation.navigate('profile');
        } catch (e: any) {
            Alert.alert('Xatolik', e?.response?.data?.message || "Saqlab bo'lmadi");
        } finally {
            setLoading(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.surface }}>
            <ScreenHeader title="Profilni tahrirlash" onBack={() => navigation.navigate('profile')} />

            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
                <ScrollView
                    contentContainerStyle={{ padding: t.spacing.md, paddingBottom: t.spacing.xxl }}
                    keyboardShouldPersistTaps="handled"
                >
                    <TextField label="Ism" required value={name} onChangeText={(v) => { setName(v); setErrName(null); }} error={errName} autoCapitalize="words" />
                    <TextField label="Familiya" required value={nameLastname} onChangeText={(v) => { setNameLastname(v); setErrLastname(null); }} error={errLastname} autoCapitalize="words" />
                    <PhoneField label="Qo'shimcha telefon" value={phoneSecond} onChangeText={(v) => { setPhoneSecond(v.replace(/\D/g, '')); setErrPhone(null); }} error={errPhone} />
                    <TextField label="Manzil" required value={address} onChangeText={(v) => { setAddress(v); setErrAddress(null); }} error={errAddress} placeholder="Toshkent shahri, Yunusobod" />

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
                </ScrollView>

                <View style={{
                    padding: t.spacing.md,
                    paddingBottom: t.spacing.lg,
                    borderTopWidth: 1,
                    borderTopColor: t.palette.border,
                    backgroundColor: t.palette.surface,
                }}>
                    <Button
                        title="Saqlash"
                        size="lg"
                        loading={loading}
                        onPress={submit}
                        leftIcon={<Feather name="check" size={20} color="#fff" />}
                    />
                </View>
            </KeyboardAvoidingView>
        </View>
    );
};

export default ProfileDataUpdate;
