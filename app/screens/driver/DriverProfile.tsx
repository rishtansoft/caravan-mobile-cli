import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, Image, Pressable, ScrollView, RefreshControl, Alert, Platform, Modal,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import { launchImageLibrary, ImageLibraryOptions, Asset } from 'react-native-image-picker';
import axios from 'axios';
import { handleLogout } from '../../store/Logout';
import CustomSwitch from '../ui/switch/Switch';
import LanguageSelector from '../ui/Languch/LanguageSelector';
import EditProfileModal from '../ui/EditProfileModal/EditProfileModal';
import { GetData } from '../AsyncStorage/AsyncStorage';
import { API_URL } from '@env';
import { ProfileProps } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';
import { Button, Card, ScreenHeader } from '../../components';

const MAX_IMAGE_SIZE = 200 * 1024;

interface ImageUploadResponse {
    didCancel?: boolean;
    errorCode?: string;
    errorMessage?: string;
    assets?: Asset[];
}

const uploadImageToAPI = async (imageUri: string, userId: string, authToken: string) => {
    const formData = new FormData();
    const fileName = imageUri.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(fileName);
    const type = match ? `image/${match[1]}` : 'image/jpeg';
    formData.append('file', {
        uri: Platform.OS === 'android' ? imageUri : imageUri.replace('file://', ''),
        type, name: fileName,
    } as any);
    const response = await axios.request({
        method: 'post',
        maxBodyLength: Infinity,
        url: `${API_URL}/api/auth/upload-profile-picture?user_id=${userId}`,
        headers: { Authorization: `Bearer ${authToken}`, 'Content-Type': 'multipart/form-data' },
        data: formData,
    });
    return response.data;
};

const DriverProfile: React.FC<ProfileProps> = ({ navigation }) => {
    const t = useTheme();
    const { isDriverMode, setDriverMode } = t as any;

    const [currentLanguage, setCurrentLanguage] = useState('uz');
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [phone, setPhone] = useState('');
    const [userId, setUserId] = useState('');
    const [token, setToken] = useState('');
    const [imgUrl, setImgUrl] = useState<string | null>(null);
    const [imageChangeModal, setImageChangeModal] = useState(false);
    const [modalVisible, setModalVisible] = useState(false);
    const [uniqueId, setUniqueId] = useState('');
    const [refreshing, setRefreshing] = useState(false);

    useEffect(() => {
        GetData('user_id').then((r) => r && setUserId(r));
        GetData('token').then((r) => r && setToken(r));
        GetData('unique_id').then((r) => r && setUniqueId(r));
    }, []);

    const fetchProfile = useCallback(async () => {
        if (!userId || !token) return;
        try {
            const res = await axios.get(
                `${API_URL}/api/auth/get-profile?user_id=${userId}`,
                { headers: { Authorization: `Bearer ${token}` } },
            );
            setFirstname(res.data.firstname || '');
            setLastname(res.data.lastname || '');
            setPhone(res.data.phone || '');
            if (res.data?.user_img) setImgUrl(res.data.user_img);
        } catch (e: any) {
            Alert.alert('Xatolik', e?.response?.data?.message || 'Profilni yuklab bo\'lmadi');
        } finally {
            setRefreshing(false);
        }
    }, [userId, token]);

    useEffect(() => { fetchProfile(); }, [fetchProfile]);

    const onRefresh = () => { setRefreshing(true); fetchProfile(); };

    const handleChoosePhoto = () => {
        const options: ImageLibraryOptions = { mediaType: 'photo', quality: 0.7, selectionLimit: 1 };
        launchImageLibrary(options, async (response: ImageUploadResponse) => {
            if (response.assets?.[0]?.uri) {
                try {
                    await uploadImageToAPI(response.assets[0].uri, userId, token);
                    fetchProfile();
                } catch (e) {
                    Alert.alert('Xatolik', "Rasmni yuklab bo'lmadi");
                }
            }
        });
        setImageChangeModal(false);
    };

    const logoutFun = () => {
        Alert.alert('Chiqish', 'Chiqishni xohlaysizmi?', [
            { text: 'Bekor', style: 'cancel' },
            { text: 'Chiqish', style: 'destructive', onPress: () => handleLogout() },
        ]);
    };

    const deleteAccountFun = () => {
        Alert.alert(
            "Akkountni o'chirish",
            "Akkountingiz va barcha ma'lumotlaringiz butunlay o'chiriladi. Davom etasizmi?",
            [
                { text: 'Bekor', style: 'cancel' },
                {
                    text: "O'chirish", style: 'destructive',
                    onPress: async () => {
                        try {
                            await axios.delete(`${API_URL}/api/auth/delete-account`, {
                                headers: { Authorization: `Bearer ${token}` },
                            });
                            await handleLogout();
                        } catch (err: any) {
                            Alert.alert('Xatolik', err?.response?.data?.message || "O'chirib bo'lmadi");
                        }
                    },
                },
            ],
        );
    };

    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <ScreenHeader title="Profil" onBack={() => navigation.navigate('active_loads')} />

            <ScrollView
                contentContainerStyle={{ padding: t.spacing.md, paddingBottom: 100 }}
                refreshControl={
                    <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[t.palette.primary]} tintColor={t.palette.primary} />
                }
            >
                {/* Profile card */}
                <Card style={{ marginBottom: t.spacing.md, alignItems: 'center', paddingVertical: t.spacing.lg }}>
                    <Pressable onPress={() => setImageChangeModal(true)}>
                        <View style={{
                            width: 96, height: 96, borderRadius: 48,
                            overflow: 'hidden',
                            backgroundColor: t.palette.primarySubtle,
                            alignItems: 'center', justifyContent: 'center',
                            borderWidth: 3,
                            borderColor: t.palette.primary,
                        }}>
                            {imgUrl ? (
                                <Image source={{ uri: imgUrl }} style={{ width: '100%', height: '100%' }} />
                            ) : (
                                <Feather name="user" size={48} color={t.palette.primary} />
                            )}
                        </View>
                        <View style={{
                            position: 'absolute', right: 0, bottom: 0,
                            width: 28, height: 28, borderRadius: 14,
                            backgroundColor: t.palette.primary,
                            alignItems: 'center', justifyContent: 'center',
                            borderWidth: 2, borderColor: '#fff',
                        }}>
                            <Feather name="camera" size={14} color="#fff" />
                        </View>
                    </Pressable>
                    <Text style={{
                        color: t.palette.ink,
                        fontSize: t.typography.h4,
                        fontWeight: '700',
                        marginTop: t.spacing.sm,
                    }}>{firstname} {lastname}</Text>
                    <Text style={{ color: t.palette.inkMuted, fontSize: t.typography.body, marginTop: 2 }}>{phone}</Text>
                    <Text style={{ color: t.palette.inkSubtle, fontSize: t.typography.bodySm, marginTop: 2 }}>ID: {uniqueId}</Text>

                    <View style={{ marginTop: t.spacing.md, alignSelf: 'stretch' }}>
                        <Button title="Tahrirlash" variant="secondary" size="md" onPress={() => setModalVisible(true)} leftIcon={<Feather name="edit-2" size={16} color={t.palette.primary} />} />
                    </View>
                </Card>

                {/* Settings */}
                <SectionTitle text="Sozlamalar" />
                <Card style={{ marginBottom: t.spacing.md }}>
                    <SettingRow icon="globe" label="Til">
                        <LanguageSelector selectedLanguage={currentLanguage} onSelectLanguage={setCurrentLanguage} />
                    </SettingRow>
                    <SettingRow icon="sun" label="Reys rejimi">
                        <CustomSwitch value={isDriverMode} onValueChange={(v: boolean) => setDriverMode(v)} />
                    </SettingRow>
                    <SettingRow icon="file-text" label="Foydalanish shartlari" last onPress={() => navigation.navigate('terms_condition')} />
                </Card>

                {/* Danger zone */}
                <Card>
                    <SettingRow icon="log-out" label="Chiqish" color={t.palette.danger} onPress={logoutFun} />
                    <SettingRow icon="trash-2" label="Akkountni o'chirish" color={t.palette.danger} onPress={deleteAccountFun} last />
                </Card>
            </ScrollView>

            <EditProfileModal
                visible={modalVisible}
                onClose={() => setModalVisible(false)}
                onChangePhoneNumber={() => { setModalVisible(false); navigation.navigate('main_phone_update'); }}
                onChangePersonalInfo={() => { setModalVisible(false); navigation.navigate('profile_update'); }}
            />

            <Modal visible={imageChangeModal} transparent animationType="slide" onRequestClose={() => setImageChangeModal(false)}>
                <Pressable
                    style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' }}
                    onPress={() => setImageChangeModal(false)}
                >
                    <View style={{
                        backgroundColor: t.palette.surface,
                        padding: t.spacing.md,
                        paddingBottom: t.spacing.xl,
                        borderTopLeftRadius: t.radius.lg,
                        borderTopRightRadius: t.radius.lg,
                    }}>
                        <Button
                            title="Galereyadan tanlash"
                            size="lg"
                            leftIcon={<Feather name="image" size={20} color="#fff" />}
                            onPress={handleChoosePhoto}
                        />
                        <View style={{ height: t.spacing.sm }} />
                        <Button title="Bekor" variant="secondary" size="lg" onPress={() => setImageChangeModal(false)} />
                    </View>
                </Pressable>
            </Modal>
        </View>
    );
};

function SectionTitle({ text }: { text: string }) {
    const t = useTheme();
    return (
        <Text style={{
            color: t.palette.inkMuted,
            fontSize: t.typography.bodySm,
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: 0.6,
            marginBottom: t.spacing.xs,
            marginHorizontal: 4,
        }}>{text}</Text>
    );
}

function SettingRow({
    icon, label, color, onPress, last, children,
}: { icon: string; label: string; color?: string; onPress?: () => void; last?: boolean; children?: React.ReactNode }) {
    const t = useTheme();
    const c = color ?? t.palette.ink;
    const Wrapper: any = onPress ? Pressable : View;
    return (
        <Wrapper
            onPress={onPress}
            android_ripple={onPress ? { color: t.palette.primarySubtle } : undefined}
            style={{
                flexDirection: 'row',
                alignItems: 'center',
                paddingVertical: t.spacing.sm,
                borderBottomWidth: last ? 0 : 1,
                borderBottomColor: t.palette.border,
                minHeight: t.sizing.tapDefault,
            }}
        >
            <Feather name={icon as any} size={t.sizing.iconMd} color={c} />
            <Text style={{
                flex: 1,
                marginLeft: t.spacing.sm,
                color: c,
                fontSize: t.typography.body,
                fontWeight: '600',
            }}>{label}</Text>
            {children}
            {onPress && !children ? <Feather name="chevron-right" size={20} color={t.palette.inkSubtle} /> : null}
        </Wrapper>
    );
}

export default DriverProfile;
