import React, { useRef } from 'react';
import {
    NativeSyntheticEvent, StyleSheet, TextInput, TextInputKeyPressEventData, View,
} from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface OTPFieldProps {
    value: string;
    onChange: (v: string) => void;
    length?: number;
    error?: boolean;
    autoFocus?: boolean;
}

export default function OTPField({
    value, onChange, length = 4, error, autoFocus,
}: OTPFieldProps) {
    const t = useTheme();
    const inputs = useRef<Array<TextInput | null>>([]);
    const digits = (value + '').padEnd(length, ' ').slice(0, length).split('');

    const handleChange = (text: string, index: number) => {
        const ch = text.replace(/\D/g, '').slice(-1) || '';
        const arr = [...digits.map((d) => (d === ' ' ? '' : d))];
        arr[index] = ch;
        onChange(arr.join(''));
        if (ch && index < length - 1) {
            inputs.current[index + 1]?.focus();
        }
    };

    const handleKeyPress = (
        event: NativeSyntheticEvent<TextInputKeyPressEventData>,
        index: number,
    ) => {
        if (event.nativeEvent.key === 'Backspace' && index > 0 && !digits[index].trim()) {
            inputs.current[index - 1]?.focus();
        }
    };

    return (
        <View style={styles.row}>
            {digits.map((d, i) => (
                <TextInput
                    key={i}
                    ref={(r) => { inputs.current[i] = r; }}
                    value={d.trim()}
                    onChangeText={(text) => handleChange(text, i)}
                    onKeyPress={(e) => handleKeyPress(e, i)}
                    keyboardType="numeric"
                    maxLength={1}
                    autoFocus={autoFocus && i === 0}
                    style={[
                        styles.cell,
                        {
                            borderColor: error
                                ? t.palette.danger
                                : d.trim()
                                    ? t.palette.primary
                                    : t.palette.border,
                            backgroundColor: error ? t.palette.dangerSubtle : t.palette.surface,
                            color: t.palette.ink,
                            fontSize: t.typography.h3,
                        },
                    ]}
                    selectionColor={t.palette.primary}
                />
            ))}
        </View>
    );
}

const styles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        justifyContent: 'center',
        gap: 12,
    },
    cell: {
        width: 64,
        height: 64,
        borderWidth: 2,
        borderRadius: 14,
        textAlign: 'center',
        fontWeight: '700',
    },
});
