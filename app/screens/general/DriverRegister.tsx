import React from 'react';
import { View, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';
import { EmptyState } from '../../components';

const DriverRegister = () => {
    const t = useTheme();
    return (
        <View style={{ flex: 1, backgroundColor: t.palette.bg }}>
            <EmptyState
                icon="user-plus"
                title="Haydovchi ro'yxati"
                description="Bu sahifa hali tayyor emas"
            />
        </View>
    );
};

export default DriverRegister;
