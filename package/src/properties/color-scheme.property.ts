/**
 * Object with prefers-color-scheme media queries
 */
export const prefersColorScheme = {
    light: 'light',
    dark: 'dark',
} as const;

/**
 * Type representing the keys of prefersColorScheme
 */
export type PrefersColorScheme = keyof typeof prefersColorScheme;