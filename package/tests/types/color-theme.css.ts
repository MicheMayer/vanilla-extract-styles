import { themes } from '@michemayer/vanilla-extract-styles'
import { utils } from '@michemayer/vanilla-extract-styles'

var standard = utils.colors.createLightnessScale({ baseline: '#e6e6e6', name: 'standard' })
var alternative = utils.colors.createLightnessScale({ baseline: '#e6e6e6', name: 'alternative' })

export const colorTheme = themes.colors.createTheme({
  ...standard,
  ...alternative,
  error: '#ff0000',
  warning: '#ffff00',
  info: '#0000ff',
})
