import React from 'react';
import { View, Text, Pressable, StyleSheet, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import IconFont from 'react-native-vector-icons/FontAwesome6';
import IconFontAwesome from 'react-native-vector-icons/FontAwesome';
import { RootStackParamList } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';

type NavbarProps = {
    activeTab: string;
    setActiveTab: (tab: keyof RootStackParamList) => void;
};

interface Tab {
    key: keyof RootStackParamList;
    matches: string[];
    label: string;
    render: (color: string, size: number) => React.ReactNode;
}

const TABS: Tab[] = [
    {
        key: 'active_loads',
        matches: ['active_loads', 'active_loads_detail', 'active_loads_map'],
        label: 'Aktiv',
        render: (c, s) => <IconFont name="truck-fast" size={s} color={c} />,
    },
    {
        key: 'history',
        matches: ['history', 'history_detail'],
        label: 'Tarix',
        render: (c, s) => <Icon name="cube-sharp" size={s} color={c} />,
    },
    {
        key: 'contact_admin',
        matches: ['contact_admin'],
        label: 'Admin',
        render: (c, s) => <IconFontAwesome name="phone" size={s} color={c} />,
    },
    {
        key: 'profile',
        matches: ['profile', 'profile_update', 'terms_condition'],
        label: 'Profil',
        render: (c, s) => <IconFontAwesome name="user-circle-o" size={s} color={c} />,
    },
];

const Navbar: React.FC<NavbarProps> = ({ activeTab, setActiveTab }) => {
    const t = useTheme();
    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: t.palette.surface,
                    paddingVertical: t.spacing.xs,
                    paddingBottom: Platform.OS === 'ios' ? 24 : t.spacing.xs,
                    borderTopColor: t.palette.border,
                    ...t.shadow.md,
                },
            ]}
        >
            {TABS.map((tab) => {
                const active = tab.matches.includes(activeTab);
                const color = active ? t.palette.primary : t.palette.inkSubtle;
                return (
                    <Pressable
                        key={tab.key}
                        style={[
                            styles.navItem,
                            { minHeight: t.sizing.tapDefault, minWidth: t.sizing.tapDefault },
                        ]}
                        android_ripple={{ color: t.palette.primarySubtle, borderless: true, radius: 32 }}
                        onPress={() => setActiveTab(tab.key)}
                        accessibilityRole="button"
                        accessibilityLabel={tab.label}
                        accessibilityState={{ selected: active }}
                    >
                        {tab.render(color, t.sizing.iconLg)}
                        <Text
                            style={{
                                fontSize: t.typography.bodySm,
                                color,
                                marginTop: 4,
                                fontWeight: active ? '700' : '500',
                            }}
                        >
                            {tab.label}
                        </Text>
                        {active ? (
                            <View
                                style={{
                                    position: 'absolute',
                                    top: 0,
                                    width: 32,
                                    height: 3,
                                    borderRadius: 2,
                                    backgroundColor: t.palette.primary,
                                }}
                            />
                        ) : null}
                    </Pressable>
                );
            })}
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
        flexDirection: 'row',
        justifyContent: 'space-around',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopLeftRadius: 20,
        borderTopRightRadius: 20,
        zIndex: 999,
    },
    navItem: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: 12,
        paddingVertical: 8,
        flex: 1,
    },
});

export default Navbar;
