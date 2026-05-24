import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { ActiveLoadsProps } from './RouterType';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import Placeholder from '../ui/SkeletonContent/SkeletonContent';
import { useTheme } from '../../theme/ThemeContext';
import { Card, EmptyState, ScreenHeader, StatusBadge } from '../../components';

interface DriverStop {
    load_id: string; latitude: string; longitude: string;
    order: number; start_time: string | null; end_time: string | null;
    location_name: string;
}
interface Cargo {
    cargo_type: string; driverStops: DriverStop[]; id: string;
    loadDetails: any | null; load_status: string; user_id: string; weight: string;
}
interface ResData {
    id: string;
    status: string;
    weight: string;
    sub_id: string;
    start_location: string | undefined;
    end_location: string | undefined;
}

const onlyAddress = (full: string | undefined) => full?.split(',')[0]?.trim() ?? '';

const ActiveOrders: React.FC<ActiveLoadsProps> = ({ navigation }) => {
    const t = useTheme();
    const isFocused = useIsFocused();

    const [user_id, setUser_id] = useState('');
    const [token, setToken] = useState('');
    const [resData, setResData] = useState<ResData[]>([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        Promise.all([GetData('user_id'), GetData('token')]).then(([u, tk]) => {
            if (u) setUser_id(u);
            if (tk) setToken(tk);
        });
    }, []);

    const fetchData = useCallback(async () => {
        if (!token || !user_id) return;
        setLoading(true);
        try {
            const res = await axios.get(
                `${API_URL}/api/loads/get-user-all-loads?user_id=${user_id}`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            const all: Cargo[] = res.data?.data ?? [];
            const filtered = all.filter((c) => c.driverStops?.length > 0);
            setResData(filtered.map((el) => ({
                id: el.id,
                status: el.load_status,
                weight: el.loadDetails?.weight ?? '',
                sub_id: el.id.slice(0, 8),
                start_location: onlyAddress(el.driverStops.find((s) => s.order === 0)?.location_name),
                end_location: onlyAddress(el.driverStops.find((s) => s.order === 1)?.location_name),
            })));
        } catch (e) {
            console.log('active orders err:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, user_id]);

    useEffect(() => {
        if (isFocused) fetchData();
    }, [isFocused, fetchData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchData();
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader
                title="Aktiv yuklarim"
                subtitle={resData.length ? `${resData.length} ta yuk` : undefined}
                onBack={() => navigation.navigate('home')}
            />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 100, flexGrow: 1 }}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        colors={[t.palette.primary]}
                        tintColor={t.palette.primary}
                    />
                }
            >
                {loading ? (
                    <Placeholder />
                ) : resData.length > 0 ? (
                    resData.map((order) => (
                        <Card
                            key={order.id}
                            onPress={() => navigation.navigate('active_loads_detail', { itemId: order.id })}
                            style={{ marginBottom: t.spacing.sm }}
                        >
                            <View style={{
                                flexDirection: 'row',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                marginBottom: t.spacing.sm,
                            }}>
                                <Text style={{
                                    color: t.palette.inkSubtle,
                                    fontSize: t.typography.bodySm,
                                    fontWeight: '600',
                                }}>#{order.sub_id}</Text>
                                <StatusBadge status={order.status} size="sm" />
                            </View>
                            <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                                <View style={{ flex: 1 }}>
                                    <Text style={{
                                        color: t.palette.ink,
                                        fontSize: t.typography.body,
                                        fontWeight: '700',
                                    }} numberOfLines={1}>{order.start_location}</Text>
                                </View>
                                <Feather name="arrow-right" size={18} color={t.palette.primary} style={{ marginHorizontal: t.spacing.sm }} />
                                <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                    <Text style={{
                                        color: t.palette.ink,
                                        fontSize: t.typography.body,
                                        fontWeight: '700',
                                        textAlign: 'right',
                                    }} numberOfLines={1}>{order.end_location}</Text>
                                </View>
                            </View>
                            {order.weight ? (
                                <View style={{ flexDirection: 'row', marginTop: t.spacing.sm }}>
                                    <View style={{
                                        flexDirection: 'row',
                                        alignItems: 'center',
                                        gap: 4,
                                        paddingVertical: 4,
                                        paddingHorizontal: 10,
                                        backgroundColor: t.palette.primarySubtle,
                                        borderRadius: t.radius.sm,
                                    }}>
                                        <Feather name="bar-chart-2" size={14} color={t.palette.primary} />
                                        <Text style={{ color: t.palette.primary, fontSize: t.typography.bodySm, fontWeight: '600' }}>
                                            {order.weight} kg
                                        </Text>
                                    </View>
                                </View>
                            ) : null}
                        </Card>
                    ))
                ) : (
                    <EmptyState
                        icon="inbox"
                        title="Aktiv yuklar yo'q"
                        description="Yangi yuk qo'shish uchun bosh sahifaga o'ting"
                    />
                )}
            </ScrollView>
        </View>
    );
};

export default ActiveOrders;
