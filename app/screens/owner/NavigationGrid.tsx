import React from 'react';
import { View, Text, Pressable, StyleSheet, Image, ScrollView } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { RootStackParamList } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';
import { Card } from '../../components';

type NavigationGridProps = {
    setActiveTab: (tab: keyof RootStackParamList) => void;
};

interface GridItem {
    key: keyof RootStackParamList;
    label: string;
    icon: string;
    color: string;
    bg: string;
    image?: any;
}

const PRIMARY_ITEMS: GridItem[] = [
    { key: 'add_loads', label: "Yuk qo'shish", icon: 'plus-square', color: '#7257FF', bg: '#F0EDFF', image: require('../../assets/img/owner/Yuk.png') },
    { key: 'active_loads', label: 'Aktiv yuklar', icon: 'truck', color: '#0050C7', bg: '#E5F0FF', image: require('../../assets/img/owner/Aktiv.png') },
    { key: 'history', label: 'Tarix', icon: 'archive', color: '#B26205', bg: '#FFEFB3', image: require('../../assets/img/owner/tarix.png') },
    { key: 'profile', label: 'Profil', icon: 'user', color: '#006341', bg: '#D7F5E5', image: require('../../assets/img/owner/profil.png') },
];

const SECONDARY_ITEMS = [
    { key: 'contact_admin' as keyof RootStackParamList, label: "Admin bilan bog'lanish", icon: 'phone' },
    { key: 'terms_condition' as keyof RootStackParamList, label: 'Foydalanish shartlari', icon: 'file-text' },
];

const NavigationGrid: React.FC<NavigationGridProps> = ({ setActiveTab }) => {
    const t = useTheme();

    return (
        <ScrollView
            contentContainerStyle={{
                padding: t.spacing.md,
                paddingBottom: 100,
            }}
        >
            <Text style={{
                color: t.palette.ink,
                fontSize: t.typography.h3,
                fontWeight: '700',
                marginBottom: t.spacing.xs,
                marginTop: t.spacing.sm,
            }}>Salom 👋</Text>
            <Text style={{
                color: t.palette.inkMuted,
                fontSize: t.typography.body,
                marginBottom: t.spacing.lg,
            }}>Bugun nima qilamiz?</Text>

            {/* Hero — Yuk qo'shish */}
            <Pressable
                onPress={() => setActiveTab('add_loads')}
                android_ripple={{ color: t.palette.primaryDark }}
                style={({ pressed }) => [{
                    backgroundColor: t.palette.primary,
                    borderRadius: t.radius.lg,
                    padding: t.spacing.lg,
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginBottom: t.spacing.md,
                    opacity: pressed ? 0.9 : 1,
                    ...t.shadow.md,
                }]}
                accessibilityRole="button"
                accessibilityLabel="Yangi yuk qo'shish"
            >
                <View style={{
                    width: 64, height: 64, borderRadius: 32,
                    backgroundColor: 'rgba(255,255,255,0.2)',
                    alignItems: 'center', justifyContent: 'center',
                    marginRight: t.spacing.md,
                }}>
                    <Feather name="plus" size={32} color="#fff" />
                </View>
                <View style={{ flex: 1 }}>
                    <Text style={{
                        color: '#fff',
                        fontSize: t.typography.h4,
                        fontWeight: '700',
                    }}>Yangi yuk qo'shish</Text>
                    <Text style={{
                        color: 'rgba(255,255,255,0.85)',
                        fontSize: t.typography.bodySm,
                        marginTop: 4,
                    }}>3 ta oddiy qadam</Text>
                </View>
                <Feather name="arrow-right" size={24} color="#fff" />
            </Pressable>

            {/* 3 ta katta grid: aktiv / tarix / profil */}
            <View style={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                gap: t.spacing.sm,
            }}>
                {PRIMARY_ITEMS.slice(1).map((item) => (
                    <Pressable
                        key={item.key}
                        onPress={() => setActiveTab(item.key)}
                        android_ripple={{ color: item.bg }}
                        style={({ pressed }) => [{
                            flexBasis: '47%',
                            flexGrow: 1,
                            backgroundColor: t.palette.surface,
                            borderRadius: t.radius.lg,
                            padding: t.spacing.md,
                            alignItems: 'flex-start',
                            opacity: pressed ? 0.85 : 1,
                            ...t.shadow.sm,
                        }]}
                    >
                        <View style={{
                            width: 48, height: 48, borderRadius: 24,
                            backgroundColor: item.bg,
                            alignItems: 'center', justifyContent: 'center',
                            marginBottom: t.spacing.sm,
                        }}>
                            <Feather name={item.icon as any} size={24} color={item.color} />
                        </View>
                        <Text style={{
                            color: t.palette.ink,
                            fontSize: t.typography.body,
                            fontWeight: '700',
                        }}>{item.label}</Text>
                    </Pressable>
                ))}
            </View>

            {/* Secondary list */}
            <View style={{ marginTop: t.spacing.lg }}>
                {SECONDARY_ITEMS.map((item) => (
                    <Card
                        key={item.key}
                        onPress={() => setActiveTab(item.key)}
                        style={{
                            marginBottom: t.spacing.sm,
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        <View style={{
                            width: 40, height: 40, borderRadius: 20,
                            backgroundColor: t.palette.primarySubtle,
                            alignItems: 'center', justifyContent: 'center',
                            marginRight: t.spacing.sm,
                        }}>
                            <Feather name={item.icon as any} size={20} color={t.palette.primary} />
                        </View>
                        <Text style={{
                            flex: 1,
                            color: t.palette.ink,
                            fontSize: t.typography.body,
                            fontWeight: '600',
                        }}>{item.label}</Text>
                        <Feather name="chevron-right" size={20} color={t.palette.inkSubtle} />
                    </Card>
                ))}
            </View>
        </ScrollView>
    );
};

const styles = StyleSheet.create({});

export default NavigationGrid;
