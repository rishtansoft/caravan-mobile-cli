import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../theme/ThemeContext';

interface StepProgressProps {
    current: number;
    total: number;
    labels?: string[];
}

export default function StepProgress({ current, total, labels }: StepProgressProps) {
    const t = useTheme();
    const pct = Math.min(1, Math.max(0, current / total));

    return (
        <View style={{ paddingHorizontal: t.spacing.md, paddingVertical: t.spacing.sm }}>
            <View style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: t.spacing.xs,
            }}>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.bodySm,
                    fontWeight: '600',
                }}>{`Qadam ${current}/${total}`}</Text>
                {labels && labels[current - 1] ? (
                    <Text style={{
                        color: t.palette.primary,
                        fontSize: t.typography.bodySm,
                        fontWeight: '700',
                    }}>{labels[current - 1]}</Text>
                ) : null}
            </View>
            <View style={{
                height: 6,
                backgroundColor: t.palette.border,
                borderRadius: 3,
                overflow: 'hidden',
            }}>
                <View style={{
                    height: 6,
                    width: `${pct * 100}%`,
                    backgroundColor: t.palette.primary,
                    borderRadius: 3,
                }} />
            </View>
        </View>
    );
}
