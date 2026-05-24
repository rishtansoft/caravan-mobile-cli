import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import { HistoryProps } from './RouterType';
import Placeholder from '../ui/SkeletonContent/SkeletonContent';
import { useTheme } from '../../theme/ThemeContext';
import { Card, EmptyState, ScreenHeader, StatusBadge } from '../../components';

interface DriverStop {
    load_id: string;
    latitude: string;
    longitude: string;
    order: number;
    location_name: string;
}
interface Cargo {
    cargo_type: string;
    driverStops: DriverStop[];
    load_id: string;
    loadDetails: any | null;
    load_status: string;
    user_id: string;
    weight: string;
}
interface ResData {
    id: string;
    load_status: string;
    weight: string;
    sub_id: string;
    start_location: string | undefined;
    end_location: string | undefined;
}

const onlyAddress = (full: string | undefined) => full?.split(',')[0]?.trim() ?? '';

const LoadHistory: React.FC<HistoryProps> = ({ navigation }) => {
    const t = useTheme();
    const isFocused = useIsFocused();

    const [user_id, setUser_id] = useState('');
    const [token, setToken] = useState('');
    const [resData, setResData] = useState<ResData[] | null>(null);
    const [refreshing, setRefreshing] = useState(false);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        Promise.all([GetData('user_id'), GetData('token')]).then(([u, tk]) => {
            if (u) setUser_id(u);
            if (tk) setToken(tk);
        });
    }, []);

    const fetchLoadData = useCallback(async () => {
        if (!token || !user_id) return;
        setLoading(true);
        try {
            const res = await axios.get(
                `${API_URL}/api/loads/get-driver-loads?user_id=${user_id}`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            const all: Cargo[] = res.data?.data ?? [];
            const filtered = all.filter((c) => c.driverStops?.length > 0);
            setResData(filtered.map((el) => ({
                id: el.load_id,
                load_status: el.load_status,
                weight: el.weight || '',
                sub_id: el.load_id.slice(0, 8),
                start_location: onlyAddress(el.driverStops.find((s) => s.order === 0)?.location_name),
                end_location: onlyAddress(el.driverStops.find((s) => s.order === 1)?.location_name),
            })));
        } catch (e) {
            console.log('history err:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, user_id]);

    useEffect(() => {
        if (isFocused) fetchLoadData();
    }, [isFocused, fetchLoadData]);

    const onRefresh = () => {
        setRefreshing(true);
        fetchLoadData();
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader
                title="Reys tarixi"
                subtitle={resData ? `${resData.length} ta reys` : undefined}
                onBack={() => navigation.navigate('active_loads')}
            />
            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{
                    padding: t.spacing.md,
                    paddingBottom: 100,
                    flexGrow: 1,
                }}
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
                ) : resData && resData.length > 0 ? (
                    resData.map((order) => (
                        <Card
                            key={order.id}
                            onPress={() => navigation.navigate('history_detail', { itemId: order.id })}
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
                                <StatusBadge status={order.load_status} size="sm" />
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
                        </Card>
                    ))
                ) : (
                    <EmptyState
                        icon="archive"
                        title="Tarix bo'sh"
                        description="Yakunlangan reyslar shu yerda ko'rinadi"
                    />
                )}
            </ScrollView>
        </View>
    );
};

const styles = StyleSheet.create({});

export default LoadHistory;
