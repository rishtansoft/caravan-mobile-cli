import React, { ReactNode } from 'react';
import { Pressable, View, ViewStyle, GestureResponderEvent } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface CardProps {
    children: ReactNode;
    onPress?: (e: GestureResponderEvent) => void;
    style?: ViewStyle;
    padding?: number;
    flat?: boolean;
}

export default function Card({ children, onPress, style, padding, flat }: CardProps) {
    const t = useTheme();
    const containerStyle: ViewStyle = {
        backgroundColor: t.palette.surface,
        borderRadius: t.radius.lg,
        padding: padding ?? t.spacing.md,
        ...(flat ? { borderWidth: 1, borderColor: t.palette.border } : t.shadow.sm),
    };

    if (onPress) {
        return (
            <Pressable
                onPress={onPress}
                android_ripple={{ color: t.palette.primarySubtle }}
                style={({ pressed }) => [
                    containerStyle,
                    pressed ? { opacity: 0.92 } : null,
                    style,
                ]}
            >
                {children}
            </Pressable>
        );
    }

    return <View style={[containerStyle, style]}>{children}</View>;
}
