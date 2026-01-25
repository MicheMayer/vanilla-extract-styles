import { createTheme as createColorTheme, createPreferedColorThemeSwitch } from './color.theme'
import { createTheme as createTypographyTheme } from './typography.theme'

export default {
    colors: {
        createTheme: createColorTheme,
        createPreferedColorThemeSwitch,
    },
    typography: {
        createTheme: createTypographyTheme,
    },
}