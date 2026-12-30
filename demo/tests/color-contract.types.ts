import { sprinkles, vars, type ColorContract } from '@michemayer/vanilla-extract-styles'

const token: keyof ColorContract = 'primaryOneDefault'
vars.colors[token]
sprinkles({ backgroundColor: { hover: 'primaryOneLight' }, color: 'textDefault' })

// @ts-expect-error The configured contract replaces package defaults.
vars.colors.standard000
// @ts-expect-error Removed tokens cannot be used in Sprinkles.
sprinkles({ color: 'shadowsDefault' })
