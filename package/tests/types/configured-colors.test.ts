import { sprinkles, themes, vars, type ColorContract, type ShadowContract } from '@michemayer/vanilla-extract-styles'

const token: keyof ColorContract = 'primaryOneDefault'
vars.colors[token]
sprinkles({ backgroundColor: { hover: 'primaryOneLight' } })
themes.shadows.createTheme({ color: 'primaryOneDefault' } satisfies ShadowContract)

// @ts-expect-error Replacing the contract removes the preset color.
vars.colors.standard000
// @ts-expect-error Sprinkles must use the configured color keys.
sprinkles({ color: 'standard000' })
// @ts-expect-error A shadow theme must use a configured theme color token.
themes.shadows.createTheme({ color: 'shadowsDefault' })
