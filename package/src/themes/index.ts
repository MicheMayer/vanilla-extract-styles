import { createTheme as createColorTheme, createPreferedColorThemeSwitch } from './color.theme'
import { createTheme as createShadowTheme } from './shadow.theme'
import { createTheme as createTypographyTheme } from './typography.theme'

export default {
    colors: {
        createTheme: createColorTheme,
        createPreferedColorThemeSwitch,
    },
    shadows: {
        createTheme: createShadowTheme,
    },
    typography: {
        createTheme: createTypographyTheme,
    },
}