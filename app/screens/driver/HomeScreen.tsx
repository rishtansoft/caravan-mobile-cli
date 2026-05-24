import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, Image, ScrollView, StyleSheet, RefreshControl, Alert, Pressable,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import { useIsFocused } from '@react-navigation/native';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import CustomSwitch from '../ui/switch/Switch';
import { ActiveLoadsProps } from './RouterType';
import Placeholder from '../ui/SkeletonContent/SkeletonContent';
import { useTheme } from '../../theme/ThemeContext';
import {
    Button, Card, EmptyState, ErrorBanner,
} from '../../components';

interface DriverStop {
    load_id: string;
    latitude: string;
    longitude: string;
    order: number;
    start_time: string | null;
    end_time: string | null;
    location_name: string;
}
interface Cargo {
    cargo_type: string;
    driverStops: DriverStop[];
    id: string;
    loadDetails: any | null;
    load_status: string;
    user_id: string;
    weight: string;
}
interface ResData {
    id: string;
    cargo_type: string;
    weight: string;
    sub_id: string;
    start_location: string | undefined;
    end_location: string | undefined;
}

const onlyAddress = (full: string | undefined) => full?.split(',')[0]?.trim() ?? '';

const HomeScreen: React.FC<ActiveLoadsProps> = ({ navigation }) => {
    const t = useTheme();
    const isFocused = useIsFocused();

    const [user_id, setUser_id] = useState('');
    const [token, setToken] = useState('');
    const [refreshing, setRefreshing] = useState(false);
    const [resData, setResData] = useState<ResData[] | null>(null);
    const [isSwitchOn, setIsSwitchOn] = useState(false);
    const [switchLoading, setSwitchLoading] = useState(false);
    const [inRegister, setInRegister] = useState(false);
    const [loading, setLoading] = useState(true);
    const [showRegisterModal, setShowRegisterModal] = useState(false);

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
            const checkRes = await axios.post(
                `${API_URL}/api/auth/check-driver?user_id=${user_id}`,
                {},
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setInRegister(!!checkRes.data?.success);

            if (checkRes.data?.success) {
                const loadsRes = await axios.get(
                    `${API_URL}/api/loads/get-all-active-loads?user_id=${user_id}`,
                    { headers: { Authorization: `Bearer ${token}` } },
                );
                const all: Cargo[] = loadsRes.data?.data ?? [];
                const filtered = all.filter((c) => c.driverStops?.length > 0);
                if (filtered.length === 0) {
                    setResData([]);
                } else {
                    setResData(filtered.map((el) => ({
                        id: el.id,
                        cargo_type: el.cargo_type,
                        weight: el?.weight ? el.loadDetails[0]?.weight ?? '' : '',
                        sub_id: el.id.slice(0, 8),
                        start_location: onlyAddress(el.driverStops.find((s) => s.order === 0)?.location_name),
                        end_location: onlyAddress(el.driverStops.find((s) => s.order === 1)?.location_name),
                    })));
                }
            } else {
                setResData([]);
            }
        } catch (e) {
            console.log('fetchLoadData err:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [token, user_id]);

    useEffect(() => {
        if (isFocused) fetchLoadData();
    }, [isFocused, fetchLoadData]);

    const toggleSwitch = async () => {
        if (!token || !user_id || switchLoading) return;
        const next = !isSwitchOn;
        setSwitchLoading(true);
        try {
            await axios.post(
                `${API_URL}/api/loads/update-driver-status`,
                { user_id, driver_status: next ? 'empty' : 'offline' },
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setIsSwitchOn(next);
        } catch (error: any) {
            Alert.alert('Xatolik', error?.response?.data?.message || "Holatni yangilab bo'lmadi");
        } finally {
            setSwitchLoading(false);
        }
    };

    const openLoad = (id: string) => {
        if (inRegister) {
            navigation.navigate('active_loads_detail', { itemId: id });
        } else {
            setShowRegisterModal(true);
        }
    };

    const onRefresh = () => {
        setRefreshing(true);
        fetchLoadData();
    };

    return (
        <ScrollView
            style={{ flex: 1, backgroundColor: t.palette.bg }}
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
            {!inRegister ? (
                <Card style={{ marginBottom: t.spacing.md, backgroundColor: t.palette.warningSubtle }} flat>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: t.spacing.sm }}>
                        <View style={{
                            width: 48, height: 48, borderRadius: 24,
                            backgroundColor: '#FFF3E0', alignItems: 'center', justifyContent: 'center',
                        }}>
                            <Feather name="user-check" size={24} color={t.palette.warningDark} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{
                                color: t.palette.warningDark,
                                fontSize: t.typography.body,
                                fontWeight: '700',
                                marginBottom: 4,
                            }}>Profil to'liq emas</Text>
                            <Text style={{
                                color: t.palette.warningDark,
                                fontSize: t.typography.bodySm,
                                lineHeight: t.typography.bodySm * t.typography.lineHeight,
                            }}>
                                Yuk olish uchun profilni to'ldiring
                            </Text>
                        </View>
                    </View>
                    <View style={{ marginTop: t.spacing.sm }}>
                        <Button
                            title="To'ldirish"
                            size="md"
                            onPress={() => navigation.navigate('profile_update')}
                            leftIcon={<Feather name="arrow-right" size={18} color="#fff" />}
                        />
                    </View>
                </Card>
            ) : null}

            {/* Online toggle */}
            <Card style={{ marginBottom: t.spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
                    <View style={{ flex: 1 }}>
                        <Text style={{
                            color: t.palette.ink,
                            fontSize: t.typography.bodyLg,
                            fontWeight: '700',
                        }}>{isSwitchOn ? "Bo'shman" : 'Ofline'}</Text>
                        <Text style={{
                            color: t.palette.inkMuted,
                            fontSize: t.typography.bodySm,
                            marginTop: 4,
                        }}>
                            {isSwitchOn ? 'Yangi yuklarni qabul qilasiz' : 'Yangi yuklar kelmaydi'}
                        </Text>
                    </View>
                    <CustomSwitch
                        onValueChange={toggleSwitch}
                        value={isSwitchOn}
                        disabled={!inRegister || switchLoading}
                    />
                </View>
            </Card>

            {/* Aktiv yuklar */}
            <View style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: t.spacing.sm,
                paddingHorizontal: 4,
            }}>
                <Text style={{
                    color: t.palette.ink,
                    fontSize: t.typography.h4,
                    fontWeight: '700',
                }}>Mavjud yuklar</Text>
                <Pressable
                    disabled={!inRegister || loading}
                    onPress={onRefresh}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    style={{ padding: t.spacing.xs }}
                >
                    <Feather
                        name="refresh-cw"
                        size={t.sizing.iconMd}
                        color={!inRegister ? t.palette.inkSubtle : t.palette.primary}
                    />
                </Pressable>
            </View>

            {loading ? (
                <Placeholder />
            ) : resData && resData.length > 0 ? (
                resData.map((order) => (
                    <Card
                        key={order.id}
                        onPress={() => openLoad(order.id)}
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
                            <Feather name="chevron-right" size={20} color={t.palette.inkSubtle} />
                        </View>
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ flex: 1 }}>
                                <Text style={{
                                    color: t.palette.ink,
                                    fontSize: t.typography.bodyLg,
                                    fontWeight: '700',
                                }} numberOfLines={1}>{order.start_location}</Text>
                            </View>
                            <Feather name="arrow-right" size={20} color={t.palette.primary} style={{ marginHorizontal: t.spacing.sm }} />
                            <View style={{ flex: 1, alignItems: 'flex-end' }}>
                                <Text style={{
                                    color: t.palette.ink,
                                    fontSize: t.typography.bodyLg,
                                    fontWeight: '700',
                                    textAlign: 'right',
                                }} numberOfLines={1}>{order.end_location}</Text>
                            </View>
                        </View>
                        <View style={{ flexDirection: 'row', gap: t.spacing.xs, marginTop: t.spacing.md }}>
                            <Tag icon="package" text={order.cargo_type} />
                            {order.weight ? <Tag icon="bar-chart-2" text={`${order.weight} kg`} /> : null}
                        </View>
                    </Card>
                ))
            ) : (
                <EmptyState
                    icon="inbox"
                    title="Hozircha yuklar yo'q"
                    description={inRegister
                        ? "Yangi yuklar paydo bo'lganda shu yerda ko'rinadi"
                        : "Avval profilni to'ldiring"}
                    action={
                        <Button
                            title="Yangilash"
                            variant="secondary"
                            size="md"
                            onPress={onRefresh}
                            leftIcon={<Feather name="refresh-cw" size={18} color={t.palette.primary} />}
                        />
                    }
                />
            )}
        </ScrollView>
    );
};

function Tag({ icon, text }: { icon: string; text: string }) {
    const t = useTheme();
    return (
        <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 4,
            paddingVertical: 4,
            paddingHorizontal: 10,
            backgroundColor: t.palette.primarySubtle,
            borderRadius: t.radius.sm,
        }}>
            <Feather name={icon as any} size={14} color={t.palette.primary} />
            <Text style={{
                color: t.palette.primary,
                fontSize: t.typography.bodySm,
                fontWeight: '600',
            }}>{text}</Text>
        </View>
    );
}

const styles = StyleSheet.create({});

export default HomeScreen;
