import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, Linking } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { HistoryDetailProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import { useTheme } from '../../theme/ThemeContext';
import {
    Button, Card, EmptyState, LoadingScreen, ScreenHeader, StatusBadge,
} from '../../components';

interface Main {
    id: string; load_status: string; cargo_type: string;
    receiver_phone: string; payer: string; description: string;
}
interface LoadLocation {
    id: string; load_id: string; latitude: string; longitude: string;
    order: number; location_name: string;
}
interface CarType { name: string }
interface LoadDetail {
    weight: number; loading_time: string; CarType: CarType;
}
interface Result { main: Main; locations: LoadLocation[]; loadDetails: LoadDetail[] }

const onlyAddress = (full: string | undefined) => full?.split(',')[0]?.trim() ?? '';

const LoadHistoryDetails: React.FC<HistoryDetailProps> = ({ navigation, route }) => {
    const t = useTheme();
    const { itemId } = route.params;

    const [user_id, setUser_id] = useState('');
    const [token, setToken] = useState('');
    const [result, setResult] = useState<Result | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([GetData('user_id'), GetData('token')]).then(([u, tk]) => {
            if (u) setUser_id(u);
            if (tk) setToken(tk);
        });
    }, []);

    const fetchDetails = useCallback(async () => {
        if (!token || !user_id) return;
        try {
            const res = await axios.post(
                `${API_URL}/api/loads/details?load_id=${itemId}`,
                { user_id },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            if (res.data?.result) setResult(res.data.result);
        } catch (e) {
            console.log('history detail err:', e);
        } finally {
            setLoading(false);
        }
    }, [token, user_id, itemId]);

    useEffect(() => { fetchDetails(); }, [fetchDetails]);

    if (loading) return <LoadingScreen text="Ma'lumotlar yuklanmoqda..." />;
    if (!result) {
        return (
            <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
                <ScreenHeader title="Reys tarixi" onBack={() => navigation.navigate('history')} />
                <EmptyState icon="alert-circle" title="Ma'lumot topilmadi" />
            </View>
        );
    }

    const main = result.main;
    const start = result.locations.find((l) => l.order === 0);
    const end = result.locations.find((l) => l.order === 1);
    const stops = result.locations.filter((l) => l.order !== 0 && l.order !== 1);
    const loadDet = result.loadDetails?.[0];
    const status = main.load_status;
    const callReceiver = () => main.receiver_phone && Linking.openURL(`tel:${main.receiver_phone}`);

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader
                title={`Reys #${itemId.slice(0, 8)}`}
                onBack={() => navigation.navigate('history')}
                rightSlot={
                    <Button
                        title="Xarita"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Feather name="map" size={18} color={t.palette.primary} />}
                        fullWidth={false}
                        onPress={() => navigation.navigate('history_detail_map', { itemId, data: result.locations as any, status, driver_id: '' } as any)}
                    />
                }
            />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 100 }}
            >
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1 }}>
                            <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm, marginBottom: 4 }}>Qayerdan</Text>
                            <Text style={{ color: t.palette.ink, fontSize: t.typography.h4, fontWeight: '700' }} numberOfLines={1}>{onlyAddress(start?.location_name)}</Text>
                        </View>
                        <Feather name="arrow-right" size={24} color={t.palette.primary} style={{ marginHorizontal: t.spacing.sm }} />
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                            <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm, marginBottom: 4 }}>Qayerga</Text>
                            <Text style={{ color: t.palette.ink, fontSize: t.typography.h4, fontWeight: '700', textAlign: 'right' }} numberOfLines={1}>{onlyAddress(end?.location_name)}</Text>
                        </View>
                    </View>
                    <View style={{ marginTop: t.spacing.sm }}>
                        <StatusBadge status={status} />
                    </View>
                </Card>

                <SectionTitle text="Marshrut" />
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <Row icon="map-pin" label="Yuk olinadigan manzil" value={start?.location_name} />
                    {stops.map((s, i) => (
                        <Row key={i} icon="map-pin" label="To'xtab o'tish" value={s.location_name} />
                    ))}
                    <Row icon="flag" label="Yetkazish manzili" value={end?.location_name} last />
                </Card>

                <SectionTitle text="Yuk haqida" />
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <Row icon="package" label="Yuk turi" value={main.cargo_type} />
                    <Row icon="bar-chart-2" label="Vazn" value={loadDet?.weight ? `${loadDet.weight} kg` : '-'} />
                    <Row icon="clock" label="Yuklash vaqti" value={loadDet?.loading_time} />
                    <Row icon="truck" label="Mashina turi" value={loadDet?.CarType?.name} last />
                </Card>

                <SectionTitle text="Qabul qiluvchi" />
                <Card>
                    <Row
                        icon="phone"
                        label="Telefon"
                        value={main.receiver_phone}
                        onPress={callReceiver}
                        valueColor={t.palette.primary}
                    />
                    <Row icon="dollar-sign" label="Kim to'ladi" value={main.payer === 'sender' ? 'Yuboruvchi' : 'Qabul qiluvchi'} />
                    {main.description ? <Row icon="message-circle" label="Izoh" value={main.description} last /> : null}
                </Card>
            </ScrollView>
        </View>
    );
};

function SectionTitle({ text }: { text: string }) {
    const t = useTheme();
    return (
        <Text style={{
            color: t.palette.inkMuted,
            fontSize: t.typography.bodySm,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 0.6,
            marginTop: t.spacing.md,
            marginBottom: t.spacing.xs,
            marginHorizontal: 4,
        }}>{text}</Text>
    );
}

function Row({
    icon, label, value, onPress, valueColor, last,
}: { icon: string; label: string; value?: string | number | null; onPress?: () => void; valueColor?: string; last?: boolean }) {
    const t = useTheme();
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'flex-start',
            paddingVertical: t.spacing.sm,
            borderBottomWidth: last ? 0 : 1,
            borderBottomColor: t.palette.border,
            minHeight: t.sizing.tapMin,
        }}>
            <View style={{
                width: 36, height: 36, borderRadius: 18,
                backgroundColor: t.palette.primarySubtle,
                alignItems: 'center', justifyContent: 'center',
                marginRight: t.spacing.sm,
            }}>
                <Feather name={icon as any} size={18} color={t.palette.primary} />
            </View>
            <View style={{ flex: 1 }}>
                <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm }}>{label}</Text>
                <Text
                    onPress={onPress}
                    style={{
                        color: valueColor ?? t.palette.ink,
                        fontSize: t.typography.body,
                        fontWeight: '600',
                        marginTop: 2,
                        lineHeight: t.typography.body * t.typography.lineHeight,
                    }}
                >
                    {value ?? '-'}
                </Text>
            </View>
        </View>
    );
}

export default LoadHistoryDetails;
