import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, Linking } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { ActiveLoadsDetailProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import { useTheme } from '../../theme/ThemeContext';
import {
    Button, Card, ConfirmDialog, EmptyState, LoadingScreen, ScreenHeader, StatusBadge,
} from '../../components';

interface Main {
    id: string; status: string; user_id: string; name: string;
    cargo_type: string; receiver_phone: string; payer: string;
    description: string; load_status: string; is_round_trip: boolean;
}
interface LoadLocation {
    id: string; status: string; load_id: string;
    latitude: string; longitude: string; order: number;
    start_time: string | null; end_time: string | null;
    location_name: string; AssignmentId: string | null;
}
interface CarType { name: string }
interface LoadDetail {
    id: string; weight: number; length: number; width: number; height: number;
    car_type_id: string; loading_time: string; CarType: CarType;
}
interface Result { main: Main; locations: LoadLocation[]; loadDetails: LoadDetail[] }

const onlyAddress = (full: string | undefined) => full?.split(',')[0]?.trim() ?? '';

const ActiveOrderDetail: React.FC<ActiveLoadsDetailProps> = ({ navigation, route }) => {
    const t = useTheme();
    const { itemId } = route.params;

    const [user_id, setUser_id] = useState('');
    const [token, setToken] = useState('');
    const [result, setResult] = useState<Result | null>(null);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [confirmDelete, setConfirmDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);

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
            console.log('details err:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, user_id, itemId]);

    useEffect(() => { fetchDetails(); }, [fetchDetails]);

    const onRefresh = () => { setRefreshing(true); fetchDetails(); };

    const handleDelete = async () => {
        setDeleting(true);
        try {
            await axios.delete(`${API_URL}/api/loads/deactivate?load_id=${itemId}`, {
                headers: { Authorization: `Bearer ${token}` },
                data: { user_id },
            });
            setConfirmDelete(false);
            navigation.navigate('active_loads');
        } catch (e: any) {
            console.log('delete err:', e?.response?.data?.message);
        } finally {
            setDeleting(false);
        }
    };

    if (loading) return <LoadingScreen text="Yuk ma'lumotlari yuklanmoqda..." />;
    if (!result) {
        return (
            <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
                <ScreenHeader title="Yuk" onBack={() => navigation.navigate('active_loads')} />
                <EmptyState
                    icon="alert-circle"
                    title="Ma'lumot topilmadi"
                    description="Yuk haqida ma'lumotni yuklab bo'lmadi"
                    action={<Button title="Qayta urinish" onPress={fetchDetails} />}
                />
            </View>
        );
    }

    const main = result.main;
    const start = result.locations.find((l) => l.order === 0);
    const end = result.locations.find((l) => l.order === 1);
    const stops = result.locations.filter((l) => l.order !== 0 && l.order !== 1);
    const loadDet = result.loadDetails?.[0];
    const status = main.load_status;
    const canDelete = status === 'posted' || status === 'assigned';
    const hasDriver = status !== 'posted';
    const callReceiver = () => main.receiver_phone && Linking.openURL(`tel:${main.receiver_phone}`);

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader
                title={`Buyurtma #${itemId.slice(0, 8)}`}
                onBack={() => navigation.navigate('active_loads')}
                rightSlot={
                    <Button
                        title="Xarita"
                        size="sm"
                        variant="ghost"
                        leftIcon={<Feather name="map" size={18} color={t.palette.primary} />}
                        fullWidth={false}
                        onPress={() =>
                            navigation.navigate('active_loads_map', {
                                itemId, data: result.locations as any, status,
                            })
                        }
                    />
                }
            />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 140 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[t.palette.primary]} tintColor={t.palette.primary} />
                }
            >
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                        <View style={{ flex: 1 }}>
                            <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm, marginBottom: 4 }}>Qayerdan</Text>
                            <Text style={{ color: t.palette.ink, fontSize: t.typography.h4, fontWeight: '700' }} numberOfLines={1}>
                                {onlyAddress(start?.location_name)}
                            </Text>
                        </View>
                        <Feather name="arrow-right" size={24} color={t.palette.primary} style={{ marginHorizontal: t.spacing.sm }} />
                        <View style={{ flex: 1, alignItems: 'flex-end' }}>
                            <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm, marginBottom: 4 }}>Qayerga</Text>
                            <Text style={{ color: t.palette.ink, fontSize: t.typography.h4, fontWeight: '700', textAlign: 'right' }} numberOfLines={1}>
                                {onlyAddress(end?.location_name)}
                            </Text>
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
                    <Row icon="truck" label="Mashina turi" value={loadDet?.CarType?.name} />
                    <Row icon="repeat" label="Borib qaytish" value={main.is_round_trip ? 'Ha' : "Yo'q"} last />
                </Card>

                <SectionTitle text="Qabul qiluvchi va to'lov" />
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <Row
                        icon="phone"
                        label="Qabul qiluvchi raqami"
                        value={main.receiver_phone}
                        onPress={callReceiver}
                        valueColor={t.palette.primary}
                    />
                    <Row icon="dollar-sign" label="Kim to'laydi" value={main.payer === 'sender' ? 'Yuboruvchi' : 'Qabul qiluvchi'} />
                    {main.description ? (
                        <Row icon="message-circle" label="Izoh" value={main.description} last />
                    ) : null}
                </Card>

                {hasDriver ? (
                    <Button
                        title="Haydovchini xaritada ko'rish"
                        size="lg"
                        variant="secondary"
                        leftIcon={<Feather name="map-pin" size={18} color={t.palette.primary} />}
                        onPress={() => navigation.navigate('active_loads_car_map', { itemId, data: result.locations as any, status })}
                    />
                ) : null}
            </ScrollView>

            {canDelete ? (
                <View style={{
                    position: 'absolute', left: 0, right: 0, bottom: 0,
                    padding: t.spacing.md,
                    paddingBottom: t.spacing.lg,
                    backgroundColor: t.palette.surface,
                    borderTopWidth: 1,
                    borderTopColor: t.palette.border,
                }}>
                    <Button
                        title="Yukni bekor qilish"
                        size="lg"
                        variant="danger"
                        leftIcon={<MaterialCommunityIcons name="cancel" size={20} color="#fff" />}
                        onPress={() => setConfirmDelete(true)}
                    />
                </View>
            ) : null}

            <ConfirmDialog
                visible={confirmDelete}
                title="Yukni bekor qilish"
                description="Bu yuk faollikdan olinadi va haydovchi ko'ra olmaydi. Davom etasizmi?"
                confirmLabel="Ha, bekor qil"
                cancelLabel="Yo'q"
                danger
                loading={deleting}
                onConfirm={handleDelete}
                onCancel={() => setConfirmDelete(false)}
            />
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

export default ActiveOrderDetail;
