import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import AddCargoForm from '../ui/AddCargoForm/AddCargoForm';
import { AddLoadSecondProps } from './RouterType';
import { StoreData, RemoveData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { Button, Card, ScreenHeader, StepProgress } from '../../components';

interface FormState {
    cargoType: { value: number; label: string } | null;
    weight: string;
    loadingTime: string;
    vehicleType: { value: string; label: string } | null;
}
interface FormErrors {
    cargoTypeError: boolean;
    weightError: boolean;
    loadingTimeError: boolean;
    vehicleTypeError: boolean;
}

const STEP_LABELS = ['Manzillar', "Yuk ma'lumotlari", 'Tasdiqlash'];

const AddLoadSecond: React.FC<AddLoadSecondProps> = ({ navigation }) => {
    const t = useTheme();

    const [formValues, setFormValues] = useState<FormState>({
        cargoType: null,
        weight: '',
        loadingTime: '',
        vehicleType: null,
    });
    const [formErrors, setFormErrors] = useState<FormErrors>({
        cargoTypeError: false,
        weightError: false,
        loadingTimeError: false,
        vehicleTypeError: false,
    });

    const cancel = async () => {
        await RemoveData('new_load_1');
        await RemoveData('new_load_2');
        await RemoveData('new_load_3');
        navigation.navigate('home');
    };

    const validate = (): boolean => {
        const errs: FormErrors = {
            cargoTypeError: !formValues.cargoType,
            weightError: !formValues.weight || isNaN(Number(formValues.weight)),
            loadingTimeError: !formValues.loadingTime,
            vehicleTypeError: !formValues.vehicleType,
        };
        setFormErrors(errs);
        return !Object.values(errs).some((e) => e);
    };

    const next = async () => {
        if (!validate()) {
            Alert.alert('Xatolik', "Barcha maydonlarni to'liq to'ldiring");
            return;
        }
        await StoreData('new_load_2', JSON.stringify(formValues));
        navigation.navigate('add_load_third');
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader title="Yangi yuk" onBack={() => navigation.navigate('add_loads')} />
            <StepProgress current={2} total={3} labels={STEP_LABELS} />

            <ScrollView
                style={{ flex: 1 }}
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 140 }}
                keyboardShouldPersistTaps="handled"
            >
                <Text style={{
                    color: t.palette.ink,
                    fontSize: t.typography.h4,
                    fontWeight: '700',
                    marginBottom: t.spacing.xs,
                }}>Yuk haqida</Text>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    marginBottom: t.spacing.md,
                    lineHeight: t.typography.body * t.typography.lineHeight,
                }}>
                    Yukning turi, vazni va mashina turini ko'rsating
                </Text>

                <Card>
                    <AddCargoForm
                        values={formValues}
                        errors={formErrors}
                        onCargoTypeChange={(v) => { setFormValues((p) => ({ ...p, cargoType: v })); if (v) setFormErrors((p) => ({ ...p, cargoTypeError: false })); }}
                        onWeightChange={(v) => { setFormValues((p) => ({ ...p, weight: v })); if (v) setFormErrors((p) => ({ ...p, weightError: false })); }}
                        onLoadingTimeChange={(v) => { setFormValues((p) => ({ ...p, loadingTime: v })); if (v) setFormErrors((p) => ({ ...p, loadingTimeError: false })); }}
                        onVehicleTypeChange={(v) => { setFormValues((p) => ({ ...p, vehicleType: v })); if (v) setFormErrors((p) => ({ ...p, vehicleTypeError: false })); }}
                    />
                </Card>
            </ScrollView>

            <View style={{
                position: 'absolute', left: 0, right: 0, bottom: 0,
                flexDirection: 'row',
                gap: t.spacing.sm,
                padding: t.spacing.md,
                paddingBottom: t.spacing.lg,
                backgroundColor: t.palette.surface,
                borderTopWidth: 1,
                borderTopColor: t.palette.border,
            }}>
                <View style={{ flex: 1 }}>
                    <Button title="Bekor" variant="secondary" size="lg" onPress={cancel} />
                </View>
                <View style={{ flex: 2 }}>
                    <Button
                        title="Davom etish"
                        size="lg"
                        onPress={next}
                        rightIcon={<Feather name="arrow-right" size={20} color="#fff" />}
                    />
                </View>
            </View>
        </View>
    );
};

export default AddLoadSecond;
