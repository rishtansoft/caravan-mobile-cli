import React, { ReactNode } from 'react';
import { View, Text, ViewStyle } from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme/ThemeContext';

interface EmptyStateProps {
    icon?: string;
    iconNode?: ReactNode;
    title: string;
    description?: string;
    action?: ReactNode;
    style?: ViewStyle;
}

export default function EmptyState({ icon = 'inbox', iconNode, title, description, action, style }: EmptyStateProps) {
    const t = useTheme();
    return (
        <View style={[{
            flex: 1,
            alignItems: 'center',
            justifyContent: 'center',
            paddingHorizontal: t.spacing.xl,
            paddingVertical: t.spacing.xxl,
        }, style]}>
            <View style={{
                width: 96, height: 96, borderRadius: 48,
                backgroundColor: t.palette.primarySubtle,
                alignItems: 'center', justifyContent: 'center',
                marginBottom: t.spacing.lg,
            }}>
                {iconNode || <Icon name={icon} size={48} color={t.palette.primary} />}
            </View>
            <Text style={{
                color: t.palette.ink,
                fontSize: t.typography.h4,
                fontWeight: '700',
                textAlign: 'center',
                marginBottom: t.spacing.xs,
            }}>{title}</Text>
            {description ? (
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    textAlign: 'center',
                    lineHeight: t.typography.body * t.typography.lineHeight,
                    marginBottom: action ? t.spacing.lg : 0,
                }}>{description}</Text>
            ) : null}
            {action}
        </View>
    );
}
