import React, { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme/ThemeContext';

interface ScreenHeaderProps {
    title: string;
    subtitle?: string;
    onBack?: () => void;
    rightSlot?: ReactNode;
    style?: ViewStyle;
}

export default function ScreenHeader({ title, subtitle, onBack, rightSlot, style }: ScreenHeaderProps) {
    const t = useTheme();
    return (
        <View style={[{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: t.spacing.md,
            paddingTop: t.spacing.md,
            paddingBottom: t.spacing.sm,
            backgroundColor: t.palette.surface,
            borderBottomWidth: 1,
            borderBottomColor: t.palette.border,
            minHeight: t.sizing.tapCritical,
        }, style]}>
            {onBack ? (
                <Pressable
                    onPress={onBack}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                    android_ripple={{ color: t.palette.primarySubtle, borderless: true, radius: 24 }}
                    style={{
                        width: t.sizing.tapMin, height: t.sizing.tapMin,
                        borderRadius: t.sizing.tapMin / 2,
                        alignItems: 'center', justifyContent: 'center',
                        marginRight: t.spacing.xs,
                    }}
                >
                    <Icon name="arrow-left" size={t.sizing.iconLg} color={t.palette.ink} />
                </Pressable>
            ) : null}

            <View style={{ flex: 1 }}>
                <Text style={{
                    color: t.palette.ink,
                    fontSize: t.typography.h4,
                    fontWeight: '700',
                }} numberOfLines={1}>{title}</Text>
                {subtitle ? (
                    <Text style={{
                        color: t.palette.inkMuted,
                        fontSize: t.typography.bodySm,
                        marginTop: 2,
                    }} numberOfLines={1}>{subtitle}</Text>
                ) : null}
            </View>

            {rightSlot}
        </View>
    );
}
