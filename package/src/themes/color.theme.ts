import { style, assignVars, createTheme as createVanillaExtractTheme } from '@vanilla-extract/css'
import { colorContract, type ColorContract } from '@contracts/color.contract.css'
import { prefersColorSchemeQuery } from '@properties/media-queries.property'

export const createTheme = (
    colors: ColorContract,
) =>
    createVanillaExtractTheme(
        {
            colors: colorContract,
        },
        {
            colors: colors,
        }
    )

export const createPreferedColorThemeSwitch = (
    light: ColorContract,
    dark: ColorContract,
) =>
    style({
        '@media': {
            [prefersColorSchemeQuery.light]: {
                vars: assignVars(colorContract, light)
            },
            [prefersColorSchemeQuery.dark]: {
                vars: assignVars(colorContract, dark)
            },
        },
    })