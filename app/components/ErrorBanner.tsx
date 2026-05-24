import React from 'react';
import { Text, View, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme/ThemeContext';

interface ErrorBannerProps {
    message: string;
    style?: ViewStyle;
    variant?: 'error' | 'warning' | 'info';
}

export default function ErrorBanner({ message, style, variant = 'error' }: ErrorBannerProps) {
    const t = useTheme();
    const palette = {
        error: { bg: t.palette.dangerSubtle, fg: t.palette.dangerDark, icon: 'alert-circle' as const },
        warning: { bg: t.palette.warningSubtle, fg: t.palette.warningDark, icon: 'alert-triangle' as const },
        info: { bg: t.palette.infoSubtle, fg: t.palette.info, icon: 'info' as const },
    }[variant];

    return (
        <View style={[{
            flexDirection: 'row',
            alignItems: 'flex-start',
            gap: t.spacing.sm,
            backgroundColor: palette.bg,
            paddingHorizontal: t.spacing.md,
            paddingVertical: t.spacing.sm,
            borderRadius: t.radius.md,
            marginVertical: t.spacing.xs,
        }, style]}>
            <Icon name={palette.icon} size={t.sizing.iconMd} color={palette.fg} />
            <Text style={{
                flex: 1,
                color: palette.fg,
                fontSize: t.typography.bodySm,
                fontWeight: '600',
                lineHeight: t.typography.bodySm * t.typography.lineHeight,
            }}>{message}</Text>
        </View>
    );
}
