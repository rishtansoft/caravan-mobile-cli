import React from 'react';
import { View } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { EmptyState } from '../../components';

const OwnerRegister = () => {
    const t = useTheme();
    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <EmptyState
                icon="briefcase"
                title="Yuk egasi ro'yxati"
                description="Bu sahifa hali tayyor emas"
            />
        </View>
    );
};

export default OwnerRegister;
