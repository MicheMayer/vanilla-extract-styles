import { vars } from '@michemayer/vanilla-extract-styles'

vars.colors.white

// @ts-expect-error An empty custom contract does not include preset colors.
vars.colors.standard000
