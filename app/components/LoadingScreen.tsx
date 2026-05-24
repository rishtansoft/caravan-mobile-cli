import React from 'react';
import { ActivityIndicator, View, Text, ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface LoadingScreenProps {
    text?: string;
    style?: ViewStyle;
    fullScreen?: boolean;
}

export default function LoadingScreen({ text = 'Yuklanmoqda...', style, fullScreen = true }: LoadingScreenProps) {
    const t = useTheme();
    return (
        <View style={[{
            flex: fullScreen ? 1 : 0,
            backgroundColor: t.palette.bg,
            alignItems: 'center',
            justifyContent: 'center',
            padding: t.spacing.xl,
        }, style]}>
            <ActivityIndicator size="large" color={t.palette.primary} />
            {text ? (
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    marginTop: t.spacing.md,
                    fontWeight: '500',
                }}>{text}</Text>
            ) : null}
        </View>
    );
}
