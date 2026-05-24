import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import LocationPicker from '../ui/LocationPicker/LocationPicker';
import MultiLocationPicker from '../ui/MultiLocationPicker/MultiLocationPicker';
import { AddLoadsProps } from './RouterType';
import { StoreData, RemoveData } from '../AsyncStorage/AsyncStorage';
import { useTheme } from '../../theme/ThemeContext';
import { Button, Card, ScreenHeader, StepProgress } from '../../components';

interface Location { name: string; latitude: number; longitude: number; }
interface LocationArr extends Location { order: number; }

const STEP_LABELS = ['Manzillar', "Yuk ma'lumotlari", 'Tasdiqlash'];

const AddLoad: React.FC<AddLoadsProps> = ({ navigation }) => {
    const t = useTheme();
    const [startLocation, setStartLocation] = useState<Location | null>(null);
    const [endLocation, setEndLocation] = useState<Location | null>(null);
    const [stopLocation, setStopLocation] = useState<Location[] | null>(null);

    const cancel = async () => {
        await RemoveData('new_load_1');
        await RemoveData('new_load_2');
        await RemoveData('new_load_3');
        navigation.navigate('home');
    };

    const next = async () => {
        if (!startLocation?.name || !startLocation?.latitude || !startLocation?.longitude) {
            Alert.alert('Xatolik', "Boshlang'ich manzilni tanlang");
            return;
        }
        if (!endLocation?.name || !endLocation?.latitude || !endLocation?.longitude) {
            Alert.alert('Xatolik', "Yetkazish manzilini tanlang");
            return;
        }
        if (stopLocation?.some((s) => !s.name || !s.latitude || !s.longitude)) {
            Alert.alert('Xatolik', "To'xtash manzillaridan biri to'liq emas");
            return;
        }
        await StoreData('new_load_1', JSON.stringify({
            start_location: startLocation,
            end_location: endLocation,
            stop_location: stopLocation && stopLocation.length > 0 ? stopLocation : [],
        }));
        navigation.navigate('add_load_second');
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader title="Yangi yuk" onBack={cancel} />
            <StepProgress current={1} total={3} labels={STEP_LABELS} />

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
                }}>Marshrutni tanlang</Text>
                <Text style={{
                    color: t.palette.inkMuted,
                    fontSize: t.typography.body,
                    marginBottom: t.spacing.md,
                    lineHeight: t.typography.body * t.typography.lineHeight,
                }}>
                    Yukning olinadigan va yetkazilish manzillarini ko'rsating
                </Text>

                <Card style={{ marginBottom: t.spacing.sm }}>
                    <LocationPicker sub_text="Yuk olinadigan manzil" onLocationSelect={setStartLocation} />
                </Card>
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <LocationPicker sub_text="Yetkazish manzili" onLocationSelect={setEndLocation} />
                </Card>
                <Card style={{ marginBottom: t.spacing.sm }}>
                    <MultiLocationPicker
                        onLocationsChange={(arr: LocationArr[]) => setStopLocation(arr)}
                        maxLocations={5}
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

export default AddLoad;
