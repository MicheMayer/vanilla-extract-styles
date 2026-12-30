import { fallbackVar } from '@vanilla-extract/css'
import { shadowContract } from '@contracts/shadow.contract.css'

const shadowColor = fallbackVar(shadowContract.color, 'currentColor')

export const shadows = {
  none: 'none',
  xs: `0px 0px 0.2px ${shadowColor}, 0px 0px 0.5px ${shadowColor}, 0px 0px 0.9px ${shadowColor}, 0px 0px 1.6px ${shadowColor}, 0px 0px 5px ${shadowColor}`,
  sm: `0px 0px 0.5px ${shadowColor},0px 0px 1.1px ${shadowColor}, 0px 0px 2px ${shadowColor}, 0px 0px 3.5px ${shadowColor}, 0px 0px 11px ${shadowColor}`,
  md: `0px 0px 0.7px ${shadowColor}, 0px 0px 1.5px ${shadowColor}, 0px 0px 2.7px ${shadowColor}, 0px 0px 4.8px ${shadowColor}, 0px 0px 15px ${shadowColor}`,
  lg: `0px 0px 1.6px ${shadowColor}, 0px 0px 3.6px ${shadowColor}, 0px 0px 6.2px ${shadowColor}, 0px 0px 11.3px ${shadowColor}, 0px 0px 35px ${shadowColor}`,
  xl: `0px 1px 2.1px ${shadowColor}, 0px 2.3px 5px ${shadowColor}, 0px 4.4px 9.4px ${shadowColor}, 0px 7.8px 16.8px ${shadowColor}, 0px 14.6px 31.3px ${shadowColor}, 0px 35px 75px ${shadowColor}`,
  '2xl': `0px 1.9px 3.3px ${shadowColor}, 0px 4.7px 8px ${shadowColor}, 0px 8.8px 15px ${shadowColor}, 0px 15.6px 26.8px ${shadowColor}, 0px 29.2px 50.1px ${shadowColor}, 0px 70px 120px ${shadowColor}`,
} as const

export type Shadow = keyof typeof shadows