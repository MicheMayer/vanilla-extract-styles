import { colorContract } from '@contracts/color.contract.css'

export const shadows = {
  none: 'none',
  xs: `0px 0px 0.2px ${colorContract.shadowsDefault}, 0px 0px 0.5px ${colorContract.shadowsDefault}, 0px 0px 0.9px ${colorContract.shadowsDefault}, 0px 0px 1.6px ${colorContract.shadowsDefault}, 0px 0px 5px ${colorContract.shadowsDefault}`,
  sm: `0px 0px 0.5px ${colorContract.shadowsDefault},0px 0px 1.1px ${colorContract.shadowsDefault}, 0px 0px 2px ${colorContract.shadowsDefault}, 0px 0px 3.5px ${colorContract.shadowsDefault}, 0px 0px 11px ${colorContract.shadowsDefault}`,
  md: `0px 0px 0.7px ${colorContract.shadowsDefault}, 0px 0px 1.5px ${colorContract.shadowsDefault}, 0px 0px 2.7px ${colorContract.shadowsDefault}, 0px 0px 4.8px ${colorContract.shadowsDefault}, 0px 0px 15px ${colorContract.shadowsDefault}`,
  lg: `0px 0px 1.6px ${colorContract.shadowsDefault}, 0px 0px 3.6px ${colorContract.shadowsDefault}, 0px 0px 6.2px ${colorContract.shadowsDefault}, 0px 0px 11.3px ${colorContract.shadowsDefault}, 0px 0px 35px ${colorContract.shadowsDefault}`,
  xl: `0px 1px 2.1px ${colorContract.shadowsDefault}, 0px 2.3px 5px ${colorContract.shadowsDefault}, 0px 4.4px 9.4px ${colorContract.shadowsDefault}, 0px 7.8px 16.8px ${colorContract.shadowsDefault}, 0px 14.6px 31.3px ${colorContract.shadowsDefault}, 0px 35px 75px ${colorContract.shadowsDefault}`,
  '2xl': `0px 1.9px 3.3px ${colorContract.shadowsDefault}, 0px 4.7px 8px ${colorContract.shadowsDefault}, 0px 8.8px 15px ${colorContract.shadowsDefault}, 0px 15.6px 26.8px ${colorContract.shadowsDefault}, 0px 29.2px 50.1px ${colorContract.shadowsDefault}, 0px 70px 120px ${colorContract.shadowsDefault}`,
} as const
  
  export type Shadow = keyof typeof shadows
  