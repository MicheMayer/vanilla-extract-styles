import { createThemeContract } from '@vanilla-extract/css'
import { colorTokens } from '@michemayer/vanilla-extract-styles/config'
import type { StylesConfiguration } from '../types/configuration'

/** Theme specific color */
type ConfiguredColors = StylesConfiguration extends { colorTokens: infer Tokens }
  ? Tokens
  : typeof colorTokens
export type ThemeColor = Extract<keyof ConfiguredColors, string>

export type ColorContract = Record<ThemeColor, string>

type InferColorGroup<T extends string> = T extends `${infer Prefix}Default`
  ? Prefix
  : never

export type ColorGroup = InferColorGroup<ThemeColor>

/** Color contract, to be able to use theme specific colors */
export const colorContract: ReturnType<typeof createThemeContract<ColorContract>> =
  createThemeContract(colorTokens)
