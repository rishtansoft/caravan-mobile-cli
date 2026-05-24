import React from 'react';
import { View, Text, Alert, Linking, Pressable, ScrollView } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { ContactAdminProps } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';
import { Card, ScreenHeader } from '../../components';

interface ContactItem {
    label: string;
    value: string;
    icon: string;
    onPress: () => void;
}

const ContactAdmin: React.FC<ContactAdminProps> = ({ navigation }) => {
    const t = useTheme();

    const open = (url: string, errMsg: string) => () =>
        Linking.openURL(url).catch(() => Alert.alert('Xatolik', errMsg));

    const items: ContactItem[] = [
        {
            label: 'Telefon raqam',
            value: '+998 99 842 79 79',
            icon: 'phone',
            onPress: open('tel:+998998427979', "Telefon raqamni ochib bo'lmadi"),
        },
        {
            label: 'Telegram kanal',
            value: '@Caravan_logistics',
            icon: 'send',
            onPress: open('https://t.me/Mgoziyev', "Telegram'ni ochib bo'lmadi"),
        },
        {
            label: 'Telegram admin',
            value: '@Caravan_admin',
            icon: 'send',
            onPress: open('https://t.me/M_goziyev', "Telegram'ni ochib bo'lmadi"),
        },
        {
            label: 'Elektron pochta',
            value: 'support@caravan.uz',
            icon: 'mail',
            onPress: open('mailto:support@caravan.uz', "Pochta'ni ochib bo'lmadi"),
        },
        {
            label: 'Veb-sayt',
            value: 'caravan.uz',
            icon: 'globe',
            onPress: open('https://caravan.uz', "Saytni ochib bo'lmadi"),
        },
    ];

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader title="Admin bilan bog'lanish" onBack={() => navigation.navigate('active_loads')} />
            <ScrollView contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 100 }}>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    marginBottom: t.spacing.md,
                    lineHeight: t.typography.body * t.typography.lineHeight,
                }}>
                    Savol yoki muammo bo'lsa, qulay usul orqali biz bilan bog'laning
                </Text>

                {items.map((item, idx) => (
                    <Card
                        key={idx}
                        onPress={item.onPress}
                        style={{
                            marginBottom: t.spacing.sm,
                            flexDirection: 'row',
                            alignItems: 'center',
                        }}
                    >
                        <View style={{
                            width: 48, height: 48, borderRadius: 24,
                            backgroundColor: t.palette.primarySubtle,
                            alignItems: 'center', justifyContent: 'center',
                            marginRight: t.spacing.md,
                        }}>
                            <Feather name={item.icon as any} size={22} color={t.palette.primary} />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Text style={{
                                color: t.palette.inkMuted,
                                fontSize: t.typography.bodySm,
                                marginBottom: 2,
                            }}>{item.label}</Text>
                            <Text style={{
                                color: t.palette.ink,
                                fontSize: t.typography.body,
                                fontWeight: '700',
                            }}>{item.value}</Text>
                        </View>
                        <Feather name="chevron-right" size={20} color={t.palette.inkSubtle} />
                    </Card>
                ))}
            </ScrollView>
        </View>
    );
};

export default ContactAdmin;
