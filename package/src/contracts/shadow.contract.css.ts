import { createThemeContract } from '@vanilla-extract/css'
import type { ThemeColor } from './color.contract.css'

export type ShadowContract = {
    color: ThemeColor,
}

/** 
 * Defines the color used for shadows.
 */
export const shadowContract = createThemeContract({ color: null })
