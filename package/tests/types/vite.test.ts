import { vanillaExtractStyles, type StylesConfig } from '@michemayer/vanilla-extract-styles/vite'

vanillaExtractStyles()
vanillaExtractStyles({})
vanillaExtractStyles({ config: {} })
vanillaExtractStyles({ vanillaExtract: { identifiers: 'short' } })

const config: StylesConfig = {}
vanillaExtractStyles({ config })
vanillaExtractStyles({ config: { colorTokens: { accent: null } } })

// @ts-expect-error Values belong in a theme, not the contract config.
vanillaExtractStyles({ config: { colorTokens: { accent: '#6750a4' } } })
