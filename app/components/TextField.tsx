import React, { forwardRef, useState } from 'react';
import {
    KeyboardTypeOptions, Pressable, StyleSheet, Text, TextInput, TextInputProps, View, ViewStyle,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import { useTheme } from '../theme/ThemeContext';

export interface TextFieldProps extends Omit<TextInputProps, 'style'> {
    label?: string;
    error?: string | null;
    hint?: string;
    leftIcon?: React.ReactNode;
    rightSlot?: React.ReactNode;
    containerStyle?: ViewStyle;
    required?: boolean;
}

const TextField = forwardRef<TextInput, TextFieldProps>(function TextField(
    { label, error, hint, leftIcon, rightSlot, containerStyle, required, ...rest },
    ref,
) {
    const t = useTheme();
    const [focused, setFocused] = useState(false);

    const borderColor = error
        ? t.palette.danger
        : focused
            ? t.palette.primary
            : t.palette.border;

    return (
        <View style={[{ marginBottom: t.spacing.md }, containerStyle]}>
            {label ? (
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.bodySm,
                    fontWeight: '600',
                    marginBottom: t.spacing.xs,
                }}>
                    {label} {required ? <Text style={{ color: t.palette.danger }}>*</Text> : null}
                </Text>
            ) : null}

            <View style={[
                styles.fieldRow,
                {
                    backgroundColor: t.palette.surface,
                    borderColor,
                    borderRadius: t.radius.md,
                    minHeight: t.sizing.inputMd,
                    paddingHorizontal: t.spacing.md,
                },
            ]}>
                {leftIcon ? <View style={{ marginRight: t.spacing.xs }}>{leftIcon}</View> : null}
                <TextInput
                    ref={ref}
                    style={[
                        styles.input,
                        {
                            color: t.palette.ink,
                            fontSize: t.typography.body,
                        },
                    ]}
                    placeholderTextColor={t.palette.inkSubtle}
                    onFocus={(e) => { setFocused(true); rest.onFocus?.(e); }}
                    onBlur={(e) => { setFocused(false); rest.onBlur?.(e); }}
                    {...rest}
                />
                {rightSlot ? <View style={{ marginLeft: t.spacing.xs }}>{rightSlot}</View> : null}
            </View>

            {error ? (
                <Text style={{
                    color: t.palette.danger,
                    fontSize: t.typography.bodySm,
                    marginTop: t.spacing.xxs,
                    fontWeight: '600',
                }}>{error}</Text>
            ) : hint ? (
                <Text style={{
                    color: t.palette.inkSubtle,
                    fontSize: t.typography.bodySm,
                    marginTop: t.spacing.xxs,
                }}>{hint}</Text>
            ) : null}
        </View>
    );
});

export default TextField;

// ============ Preset variants ============

export interface PhoneFieldProps extends Omit<TextFieldProps, 'keyboardType' | 'autoCapitalize'> {}
export function PhoneField(props: PhoneFieldProps) {
    return (
        <TextField
            keyboardType="phone-pad"
            autoCapitalize="none"
            autoCorrect={false}
            placeholder="+998901234567"
            maxLength={13}
            {...props}
        />
    );
}

export interface PasswordFieldProps extends Omit<TextFieldProps, 'secureTextEntry' | 'autoCapitalize' | 'rightSlot'> {}
export function PasswordField(props: PasswordFieldProps) {
    const t = useTheme();
    const [hidden, setHidden] = useState(true);
    return (
        <TextField
            secureTextEntry={hidden}
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="password"
            rightSlot={
                <Pressable
                    onPress={() => setHidden(!hidden)}
                    hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                >
                    <Icon name={hidden ? 'eye' : 'eye-off'} size={t.sizing.iconMd} color={t.palette.inkSubtle} />
                </Pressable>
            }
            {...props}
        />
    );
}

export interface NumberFieldProps extends Omit<TextFieldProps, 'keyboardType' | 'autoCapitalize'> {}
export function NumberField(props: NumberFieldProps) {
    return (
        <TextField
            keyboardType="numeric"
            autoCapitalize="none"
            autoCorrect={false}
            {...props}
        />
    );
}

const styles = StyleSheet.create({
    fieldRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1.5,
    },
    input: {
        flex: 1,
        paddingVertical: 0,
        textAlignVertical: 'center',
    },
});
