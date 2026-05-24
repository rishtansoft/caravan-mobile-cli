import React, { useEffect, useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { API_URL } from '@env';
import AddReceiverForm from '../ui/AddReceiverForm/AddReceiverForm';
import { AddLoadThirdProps } from './RouterType';
import { StoreData, GetData, RemoveData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { Button, Card, ScreenHeader, StepProgress } from '../../components';

interface LoadData {
    cargoType: { label: string; value: string };
    loadingTime: string;
    vehicleType: { label: string; value: string };
    weight: string;
}
interface LocationData {
    start_location: { latitude: number; longitude: number; name: string };
    end_location: { latitude: number; longitude: number; name: string };
    stop_location: { latitude: number; longitude: number; name: string; order: number }[];
}

const PHONE_REGEX = /^998\d{9}$/;
const STEP_LABELS = ['Manzillar', "Yuk ma'lumotlari", 'Qabul qiluvchi'];

const AddLoadThird: React.FC<AddLoadThirdProps> = ({ navigation }) => {
    const t = useTheme();

    const [phone, setPhone] = useState('');
    const [payer, setPayer] = useState<'sender' | 'receiver'>('sender');
    const [roundTrip, setRoundTrip] = useState(false);
    const [comment, setComment] = useState('');
    const [phoneError, setPhoneError] = useState(false);
    const [payerError, setPayerError] = useState(false);
    const [roundTripError, setRoundTripError] = useState(false);
    const [commentError, setCommentError] = useState(false);

    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [locations, setLocations] = useState<LocationData | null>(null);
    const [loadData, setLoadData] = useState<LoadData | null>(null);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        GetData('user_id').then((r) => r && setUserId(r));
        GetData('token').then((r) => r && setToken(r));
        GetData('new_load_1').then((r) => { if (r) try { setLocations(JSON.parse(r)); } catch {} });
        GetData('new_load_2').then((r) => { if (r) try { setLoadData(JSON.parse(r)); } catch {} });
    }, []);

    const cancel = async () => {
        await RemoveData('new_load_1');
        await RemoveData('new_load_2');
        await RemoveData('new_load_3');
        navigation.navigate('home');
    };

    const submit = async () => {
        const phoneOk = phone && PHONE_REGEX.test(phone);
        const commentOk = !!comment;
        if (!phoneOk) setPhoneError(true); else setPhoneError(false);
        if (!commentOk) setCommentError(true); else setCommentError(false);
        if (!phoneOk || !commentOk) {
            Alert.alert('Xatolik', "Telefon raqami va izoh maydonini to'ldiring");
            return;
        }
        if (!userId || !token || !locations || !loadData) {
            Alert.alert('Xatolik', "Avvalgi qadamlardagi ma'lumotlar yo'q. Iltimos qaytadan boshlang.");
            return;
        }

        const stop_locations = (locations.stop_location || []).map((el) => ({
            address: el.name, lat: el.latitude, lon: el.longitude, order: el.order,
        }));

        const resData = {
            user_id: userId,
            name: `Yuk- ${new Date().toISOString()}`,
            cargo_type: loadData.cargoType.value,
            receiver_phone: '+' + phone,
            payer,
            description: comment || '',
            origin_location: {
                address: locations.start_location.name,
                lat: locations.start_location.latitude,
                lon: locations.start_location.longitude,
            },
            destination_location: {
                address: locations.end_location.name,
                lat: locations.end_location.latitude,
                lon: locations.end_location.longitude,
            },
            stop_locations,
            weight: loadData.weight,
            car_type_id: loadData.vehicleType.value,
            loading_time: loadData.loadingTime,
            is_round_trip: roundTrip,
            length: 2, width: 1, height: 1,
        };

        setSubmitting(true);
        try {
            await axios.post(`${API_URL}/api/loads/create`, resData, {
                headers: { Authorization: `Bearer ${token}` },
            });
            await RemoveData('new_load_1');
            await RemoveData('new_load_2');
            await RemoveData('new_load_3');
            Alert.alert('Tayyor', "Yuk muvaffaqiyatli e'lon qilindi!", [
                { text: 'OK', onPress: () => navigation.navigate('active_loads') },
            ]);
        } catch (error: any) {
            Alert.alert('Xatolik', error?.response?.data?.message || error?.message || "Yukni yaratib bo'lmadi");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader title="Yangi yuk" onBack={() => navigation.navigate('add_load_second')} />
            <StepProgress current={3} total={3} labels={STEP_LABELS} />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 140 }}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={{
                    color: t.palette.ink,
                    fontSize: t.typography.h4,
                    fontWeight: '700',
                    marginBottom: t.spacing.xs,
                }}>Qabul qiluvchi va to'lov</Text>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    marginBottom: t.spacing.md,
                    lineHeight: t.typography.body * t.typography.lineHeight,
                }}>
                    Yukni qabul qiluvchi haqida ma'lumot va to'lov shartlari
                </Text>

                <Card>
                    <AddReceiverForm
                        phone={phone}
                        payer={payer}
                        roundTrip={roundTrip}
                        comment={comment}
                        phoneError={phoneError}
                        payerError={payerError}
                        roundTripError={roundTripError}
                        commentError={commentError}
                        onPhoneChange={(v: string) => { setPhone(v); if (v) setPhoneError(false); }}
                        onPayerChange={setPayer}
                        onRoundTripChange={setRoundTrip}
                        onCommentChange={(v: string) => { setComment(v); if (v) setCommentError(false); }}
                    />
                </Card>
            </ScrollView>

            <View style={{
                position: 'absolute', left: 0, right: 0, bottom: 0,
                flexDirection: 'row',
                gap: t.spacing.sm,
                padding: t.spacing.md,
                paddingBottom: t.spacing.lg,
                backgroundColor: t.palette.surface,
                borderTopWidth: 1,
                borderTopColor: t.palette.border,
            }}>
                <View style={{ flex: 1 }}>
                    <Button title="Bekor" variant="secondary" size="lg" onPress={cancel} disabled={submitting} />
                </View>
                <View style={{ flex: 2 }}>
                    <Button
                        title="Yuk e'lon qilish"
                        size="lg"
                        loading={submitting}
                        onPress={submit}
                        leftIcon={<Feather name="check" size={20} color="#fff" />}
                    />
                </View>
            </View>
        </View>
    );
};

export default AddLoadThird;
