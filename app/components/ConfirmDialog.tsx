import React from 'react';
import { Modal, Pressable, Text, View } from 'react-native';
import Button from './Button';
import { useTheme } from '../theme/ThemeContext';

interface ConfirmDialogProps {
    visible: boolean;
    title: string;
    description?: string;
    confirmLabel?: string;
    cancelLabel?: string;
    danger?: boolean;
    loading?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
}

export default function ConfirmDialog({
    visible, title, description, confirmLabel = 'Tasdiqlash', cancelLabel = 'Bekor',
    danger, loading, onConfirm, onCancel,
}: ConfirmDialogProps) {
    const t = useTheme();

    return (
        <Modal
            visible={visible}
            transparent
            animationType="fade"
            onRequestClose={onCancel}
        >
            <Pressable
                style={{
                    flex: 1,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: t.spacing.lg,
                }}
                onPress={onCancel}
            >
                <Pressable
                    onPress={(e) => e.stopPropagation()}
                    style={{
                        backgroundColor: t.palette.surface,
                        borderRadius: t.radius.lg,
                        padding: t.spacing.lg,
                        width: '100%',
                        maxWidth: 420,
                        ...t.shadow.lg,
                    }}
                >
                    <Text style={{
                        color: t.palette.ink,
                        fontSize: t.typography.h4,
                        fontWeight: '700',
                        marginBottom: description ? t.spacing.xs : t.spacing.lg,
                    }}>{title}</Text>

                    {description ? (
                        <Text style={{
                            color: t.palette.inkMuted,
                            fontSize: t.typography.body,
                            lineHeight: t.typography.body * t.typography.lineHeight,
                            marginBottom: t.spacing.lg,
                        }}>{description}</Text>
                    ) : null}

                    <View style={{ flexDirection: 'row', gap: t.spacing.sm }}>
                        <View style={{ flex: 1 }}>
                            <Button
                                title={cancelLabel}
                                variant="secondary"
                                onPress={onCancel}
                                disabled={loading}
                            />
                        </View>
                        <View style={{ flex: 1 }}>
                            <Button
                                title={confirmLabel}
                                variant={danger ? 'danger' : 'primary'}
                                onPress={onConfirm}
                                loading={loading}
                            />
                        </View>
                    </View>
                </Pressable>
            </Pressable>
        </Modal>
    );
}
