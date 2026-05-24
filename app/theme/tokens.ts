/**
 * Caravan Design Tokens
 *
 * Mobile design system uchun yagona manba. Hech qachon screen kodda
 * hardcoded color/spacing/fontSize ishlatmang — shu yerdan oling.
 *
 * Brand: #5336E2 (deep purple) + #7257FF (amber-ish accent).
 * Driver-friendly: min tap target 56dp, min font 16sp, hi-contrast Driver Mode.
 */

export const palette = {
    // Brand
    primary: '#5336E2',
    primaryDark: '#3D27B5',
    primaryLight: '#7257FF',
    primarySubtle: '#F0EDFF',

    accent: '#F59E0B',
    accentDark: '#B26205',
    accentSubtle: '#FFEFB3',

    // Neutrals
    ink: '#131214',         // Main text
    inkMuted: '#5C5870',    // Secondary text
    inkSubtle: '#A09EAE',   // Placeholder, hint
    inkInverse: '#FFFFFF',  // Text on dark bg

    bg: '#F4F6F7',          // App bg
    surface: '#FFFFFF',     // Card bg
    surfaceAlt: '#F8F7FF',  // Subtle card alt
    border: '#E5E7EB',
    borderStrong: '#CBD5E0',

    // Semantic
    success: '#0F9D58',
    successSubtle: '#D7F5E5',
    successDark: '#006341',

    warning: '#F59E0B',
    warningSubtle: '#FFEFB3',
    warningDark: '#B26205',

    danger: '#D32F2F',
    dangerSubtle: '#FFE5E5',
    dangerDark: '#991B1B',

    info: '#0050C7',
    infoSubtle: '#E5F0FF',

    // Status color map (load_status)
    statusPosted: '#5336E2',
    statusPostedBg: '#F0EDFF',
    statusAssigned: '#0050C7',
    statusAssignedBg: '#E5F0FF',
    statusPickedUp: '#B26205',
    statusPickedUpBg: '#FFEFB3',
    statusInTransit: '#E28F36',
    statusInTransitBg: '#FFE9D1',
    statusDelivered: '#006341',
    statusDeliveredBg: '#D7F5E5',
} as const;

/** Driver Mode palette — yuqori kontrast, sariq matn, qora fon (sun glare uchun) */
export const driverPalette = {
    ...palette,
    bg: '#0A0A0A',
    surface: '#1A1A1A',
    surfaceAlt: '#222222',
    ink: '#FFFFFF',
    inkMuted: '#D4D4D4',
    inkSubtle: '#999999',
    border: '#333333',
    borderStrong: '#555555',

    primary: '#FFCC00',      // Yellow — eng yaxshi sunlight contrast
    primaryDark: '#FFB300',
    primaryLight: '#FFD633',
    primarySubtle: '#3D3000',

    accent: '#FFCC00',
    accentDark: '#FFB300',
    accentSubtle: '#3D3000',
} as const;

export const spacing = {
    xxs: 4,
    xs: 8,
    sm: 12,
    md: 16,
    lg: 24,
    xl: 32,
    xxl: 48,
} as const;

export const radius = {
    xs: 4,
    sm: 8,
    md: 12,
    lg: 16,
    xl: 24,
    pill: 999,
} as const;

export const typography = {
    // FontSize
    caption: 12,    // sub-text, timestamps
    bodySm: 14,     // helper text
    body: 16,       // default body, min for driver
    bodyLg: 18,     // emphasized body, primary actions
    h4: 20,         // card title
    h3: 24,         // screen title
    h2: 28,         // hero
    h1: 32,         // splash
    // LineHeight multiplier
    lineHeight: 1.4,
    lineHeightTight: 1.2,
} as const;

/** Driver Mode — bir pog'ona katta */
export const driverTypography = {
    caption: 14,
    bodySm: 16,
    body: 18,
    bodyLg: 22,
    h4: 24,
    h3: 28,
    h2: 32,
    h1: 38,
    lineHeight: 1.4,
    lineHeightTight: 1.2,
} as const;

/** Tap targets — Android Material 48dp min. Bizning driver — 56dp default, 64dp critical, 72dp driver-mode */
export const sizing = {
    tapMin: 48,
    tapDefault: 56,
    tapCritical: 64,
    tapDriverMode: 72,

    // Button heights
    btnSm: 40,
    btnMd: 56,    // default — haydovchi uchun
    btnLg: 64,    // critical actions
    btnXl: 72,    // driver-mode

    // Input heights
    inputMd: 56,
    inputLg: 64,

    // Icon sizes
    iconSm: 18,
    iconMd: 24,
    iconLg: 32,
    iconXl: 40,

    // Avatar
    avatarSm: 32,
    avatarMd: 48,
    avatarLg: 64,
} as const;

export const shadow = {
    none: {},
    sm: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.08,
        shadowRadius: 2,
        elevation: 2,
    },
    md: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.12,
        shadowRadius: 6,
        elevation: 4,
    },
    lg: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.15,
        shadowRadius: 16,
        elevation: 10,
    },
} as const;

export type Palette = typeof palette;
export type Typography = typeof typography;
