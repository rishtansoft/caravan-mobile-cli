import React from 'react';
import {
    ActivityIndicator, Pressable, StyleSheet, Text, View, ViewStyle, TextStyle, GestureResponderEvent,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost';
export type ButtonSize = 'sm' | 'md' | 'lg' | 'xl';

export interface ButtonProps {
    title: string;
    onPress?: (e: GestureResponderEvent) => void;
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    disabled?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
    fullWidth?: boolean;
    style?: ViewStyle;
    testID?: string;
}

export default function Button({
    title, onPress, variant = 'primary', size = 'md',
    loading, disabled, leftIcon, rightIcon, fullWidth = true, style, testID,
}: ButtonProps) {
    const t = useTheme();
    const isDisabled = disabled || loading;

    const heightMap: Record<ButtonSize, number> = {
        sm: t.sizing.btnSm,
        md: t.sizing.btnMd,
        lg: t.sizing.btnLg,
        xl: t.sizing.btnXl,
    };
    const fontMap: Record<ButtonSize, number> = {
        sm: t.typography.bodySm,
        md: t.typography.body,
        lg: t.typography.bodyLg,
        xl: t.typography.h4,
    };

    const palette = variantPalette(t.palette, variant, !!isDisabled);

    const containerStyle: ViewStyle = {
        backgroundColor: palette.bg,
        borderColor: palette.border,
        borderWidth: variant === 'secondary' || variant === 'ghost' ? 1.5 : 0,
        height: heightMap[size],
        borderRadius: t.radius.md,
        paddingHorizontal: t.spacing.lg,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: t.spacing.xs,
        opacity: isDisabled ? 0.55 : 1,
        alignSelf: fullWidth ? 'stretch' : 'flex-start',
    };

    const textStyle: TextStyle = {
        color: palette.text,
        fontSize: fontMap[size],
        fontWeight: '700',
        letterSpacing: 0.2,
    };

    return (
        <Pressable
            testID={testID}
            disabled={isDisabled}
            onPress={onPress}
            android_ripple={{ color: palette.ripple }}
            style={({ pressed }) => [
                containerStyle,
                pressed && !isDisabled ? { opacity: 0.85 } : null,
                style,
            ]}
            hitSlop={size === 'sm' ? { top: 8, bottom: 8, left: 8, right: 8 } : undefined}
        >
            {loading ? (
                <ActivityIndicator size="small" color={palette.text} />
            ) : (
                <>
                    {leftIcon ? <View>{leftIcon}</View> : null}
                    <Text style={textStyle} numberOfLines={1}>{title}</Text>
                    {rightIcon ? <View>{rightIcon}</View> : null}
                </>
            )}
        </Pressable>
    );
}

function variantPalette(p: any, variant: ButtonVariant, disabled: boolean) {
    switch (variant) {
        case 'primary':
            return {
                bg: p.primary,
                border: 'transparent',
                text: p.inkInverse,
                ripple: p.primaryDark,
            };
        case 'secondary':
            return {
                bg: 'transparent',
                border: p.primary,
                text: p.primary,
                ripple: p.primarySubtle,
            };
        case 'danger':
            return {
                bg: p.danger,
                border: 'transparent',
                text: p.inkInverse,
                ripple: p.dangerDark,
            };
        case 'ghost':
            return {
                bg: 'transparent',
                border: 'transparent',
                text: p.primary,
                ripple: p.primarySubtle,
            };
    }
}

const styles = StyleSheet.create({});
