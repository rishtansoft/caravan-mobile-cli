import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export type LoadStatus =
    | 'posted'
    | 'assigned'
    | 'in_transit_get_load'
    | 'arrived_picked_up'
    | 'picked_up'
    | 'in_transit'
    | 'delivered'
    | 'cancelled';

const STATUS_MAP: Record<string, { bg: string; fg: string; label: string }> = {
    posted: { bg: 'statusPostedBg', fg: 'statusPosted', label: 'Qidirilmoqda' },
    assigned: { bg: 'statusAssignedBg', fg: 'statusAssigned', label: 'Tasdiqlangan' },
    in_transit_get_load: { bg: 'statusAssignedBg', fg: 'statusAssigned', label: 'Yukni olishga ketmoqda' },
    arrived_picked_up: { bg: 'statusPickedUpBg', fg: 'statusPickedUp', label: 'Yetib kelgan' },
    picked_up: { bg: 'statusPickedUpBg', fg: 'statusPickedUp', label: 'Yuk ortildi' },
    in_transit: { bg: 'statusInTransitBg', fg: 'statusInTransit', label: "Yo'lda" },
    delivered: { bg: 'statusDeliveredBg', fg: 'statusDelivered', label: 'Yetkazildi' },
    cancelled: { bg: 'dangerSubtle', fg: 'danger', label: 'Bekor qilindi' },
};

interface StatusBadgeProps {
    status: string;
    size?: 'sm' | 'md';
    style?: ViewStyle;
}

export default function StatusBadge({ status, size = 'md', style }: StatusBadgeProps) {
    const t = useTheme();
    const cfg = STATUS_MAP[status] || STATUS_MAP.posted;
    const bg = (t.palette as any)[cfg.bg] ?? t.palette.primarySubtle;
    const fg = (t.palette as any)[cfg.fg] ?? t.palette.primary;

    return (
        <View style={[{
            backgroundColor: bg,
            paddingHorizontal: size === 'sm' ? t.spacing.xs : t.spacing.sm,
            paddingVertical: size === 'sm' ? t.spacing.xxs : t.spacing.xs,
            borderRadius: t.radius.sm,
            alignSelf: 'flex-start',
        }, style]}>
            <Text style={{
                color: fg,
                fontSize: size === 'sm' ? t.typography.caption : t.typography.bodySm,
                fontWeight: '700',
            }}>{cfg.label}</Text>
        </View>
    );
}

export function statusLabel(status: string): string {
    return STATUS_MAP[status]?.label ?? status;
}
