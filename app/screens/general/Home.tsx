import React, { useState } from 'react';
import { StyleSheet, View, Text, Dimensions, Image, Pressable } from 'react-native';
import AppIntroSlider from 'react-native-app-intro-slider';
import { HomeProps } from './RouterType';
import { useTheme } from '../../theme/ThemeContext';
import { Button } from '../../components';

interface Slide {
    key: string;
    image: any;
    text: string;
    sub_text: string;
}

const slides: Slide[] = [
    {
        key: '1',
        image: require('../../assets/img/onboarding/slide1_truck.png'),
        text: "Yuk topish endi oson",
        sub_text: "Caravan bilan O'zbekiston bo'ylab yuk topish va olib o'tish bir necha qadamda.",
    },
    {
        key: '2',
        image: require('../../assets/img/onboarding/slide2_driver.png'),
        text: 'Ishonchli haydovchilar',
        sub_text: "Tasdiqlangan haydovchilar bilan yukingizni xavfsiz manzilga yetkazing.",
    },
    {
        key: '3',
        image: require('../../assets/img/onboarding/slide3_tracking.png'),
        text: 'Real vaqtda kuzating',
        sub_text: "Yukingiz qaerda — har lahzada xaritada ko'rib turing.",
    },
];

const IntroScreen: React.FC<HomeProps> = ({ navigation }) => {
    const t = useTheme();
    const [activeIndex, setActiveIndex] = useState(0);

    const renderItem = ({ item }: { item: Slide }) => (
        <View style={styles.slide}>
            <Image source={item.image} style={styles.image} />
            <Text style={{
                marginTop: t.spacing.lg,
                textAlign: 'center',
                fontSize: t.typography.h2,
                color: t.palette.ink,
                fontWeight: '700',
                paddingHorizontal: t.spacing.md,
                lineHeight: t.typography.h2 * t.typography.lineHeightTight,
            }}>{item.text}</Text>
            <Text style={{
                marginTop: t.spacing.sm,
                textAlign: 'center',
                fontSize: t.typography.body,
                color: t.palette.inkMuted,
                paddingHorizontal: t.spacing.lg,
                lineHeight: t.typography.body * t.typography.lineHeight,
            }}>{item.sub_text}</Text>
        </View>
    );

    return (
        <View style={[styles.container, { backgroundColor: t.palette.surface }]}>
            <AppIntroSlider<Slide>
                data={slides}
                renderItem={renderItem}
                renderPagination={(idx) => {
                    setTimeout(() => setActiveIndex(idx), 0);
                    return (
                        <View style={styles.paginationContainer}>
                            <View style={styles.paginationDots}>
                                {slides.map((_, i) => (
                                    <View
                                        key={i}
                                        style={[
                                            styles.dot,
                                            {
                                                backgroundColor: i === idx
                                                    ? t.palette.primary
                                                    : t.palette.border,
                                                width: i === idx ? 24 : 8,
                                            },
                                        ]}
                                    />
                                ))}
                            </View>
                        </View>
                    );
                }}
                showPrevButton={false}
                showNextButton={false}
                showDoneButton={false}
            />
            <View style={{
                paddingHorizontal: t.spacing.md,
                paddingBottom: t.spacing.xl,
                paddingTop: t.spacing.md,
            }}>
                <Button
                    title="Ro'yxatdan o'tish"
                    size="lg"
                    onPress={() => navigation.navigate('register')}
                />
                <Pressable
                    onPress={() => navigation.navigate('login')}
                    style={{ alignItems: 'center', paddingTop: t.spacing.md }}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                    <Text style={{ color: t.palette.inkMuted, fontSize: t.typography.body }}>
                        Akkountingiz bormi?{' '}
                        <Text style={{ color: t.palette.primary, fontWeight: '700' }}>
                            Kirish
                        </Text>
                    </Text>
                </Pressable>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    slide: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        paddingTop: 60,
        paddingBottom: 120,
    },
    image: {
        width: Dimensions.get('window').width * 0.7,
        height: Dimensions.get('window').width * 0.7,
        resizeMode: 'contain',
    },
    paginationContainer: {
        position: 'absolute',
        bottom: 24,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    paginationDots: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 6,
    },
    dot: {
        height: 8,
        borderRadius: 4,
    },
});

export default IntroScreen;
