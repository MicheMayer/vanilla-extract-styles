import type { ThemeColor } from '@contracts/color.contract.css'
import { createLightnessScale } from '@utils/color.utils'

/* eslint-disable jsdoc/require-jsdoc */
export type LightnessScale = {
    '000': string;
    '010': string;
    '020': string;
    '030': string;
    '040': string;
    '050': string;
    '060': string;
    '070': string;
    '080': string;
    '090': string;
    '100': string;
  }

/** All common colors, that are not theme specific */
export const colors = {
    ...createLightnessScale({ baseline: '#f5f5f5', name: 'whiteSmoke' }),
    ...createLightnessScale({ baseline: '#101921', name: 'graphite' }),
    ...createLightnessScale({ baseline: '#eeedec', name: 'skeletonLight' }),
    ...createLightnessScale({ baseline: '#fffd66', name: 'mark' }),
    white: '#ffffff',
    black: '#000000',
    transparent: 'transparent',
    inherit: 'inherit',
} as const

/** Type of a global, theme unspecific color */
export type GlobalColor = keyof typeof colors

/** Type of a color, including theme and common colors */
export type Color = GlobalColor | ThemeColor