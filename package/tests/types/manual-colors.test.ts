import { sprinkles, vars } from '@michemayer/vanilla-extract-styles'

vars.colors.manualAccent
sprinkles({ color: 'manualAccent' })

// @ts-expect-error A manual config replaces the default contract.
vars.colors.standard000
