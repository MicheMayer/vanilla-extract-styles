import { sprinkles, vars } from '@michemayer/vanilla-extract-styles'

vars.colors.standard000
sprinkles({ backgroundColor: { hover: 'standard000' } })

// @ts-expect-error The configured color is not part of the default contract.
vars.colors.primaryOneDefault
