import { vanillaExtractStyles } from '@michemayer/vanilla-extract-styles/vite'
import * as config from './styles.config'

export default {
  plugins: [
    vanillaExtractStyles({ config })
  ]
}