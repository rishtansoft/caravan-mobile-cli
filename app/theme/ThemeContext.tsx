import React, { createContext, useContext, useMemo, useState, ReactNode, useEffect } from 'react';
import { StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
    palette, driverPalette,
    typography, driverTypography,
    spacing, radius, sizing, shadow,
    Palette, Typography,
} from './tokens';

const DRIVER_MODE_KEY = 'driver_mode_v1';

export interface AppTheme {
    isDriverMode: boolean;
    palette: Palette;
    typography: Typography;
    spacing: typeof spacing;
    radius: typeof radius;
    sizing: typeof sizing;
    shadow: typeof shadow;
}

interface ThemeContextValue extends AppTheme {
    setDriverMode: (on: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
    const [isDriverMode, setIsDriverModeState] = useState(false);

    useEffect(() => {
        AsyncStorage.getItem(DRIVER_MODE_KEY)
            .then((v) => { if (v === '1') setIsDriverModeState(true); })
            .catch(() => {});
    }, []);

    const setDriverMode = (on: boolean) => {
        setIsDriverModeState(on);
        AsyncStorage.setItem(DRIVER_MODE_KEY, on ? '1' : '0').catch(() => {});
        StatusBar.setBarStyle(on ? 'light-content' : 'dark-content', true);
    };

    const value = useMemo<ThemeContextValue>(() => ({
        isDriverMode,
        palette: (isDriverMode ? driverPalette : palette) as Palette,
        typography: (isDriverMode ? driverTypography : typography) as Typography,
        spacing,
        radius,
        sizing,
        shadow,
        setDriverMode,
    }), [isDriverMode]);

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
    const ctx = useContext(ThemeContext);
    if (!ctx) {
        // Provider'siz fallback (legacy screens uchun)
        return {
            isDriverMode: false,
            palette: palette as Palette,
            typography: typography as Typography,
            spacing,
            radius,
            sizing,
            shadow,
            setDriverMode: () => {},
        };
    }
    return ctx;
}
