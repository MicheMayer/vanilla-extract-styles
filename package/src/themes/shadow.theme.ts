import { createTheme as createVanillaExtractTheme } from '@vanilla-extract/css'
import { colorContract } from '@contracts/color.contract.css'
import { shadowContract, type ShadowContract } from '@contracts/shadow.contract.css'

export const createTheme = ({ color }: ShadowContract) => {
    if (!Object.hasOwn(colorContract, color)) {
        throw new Error(`Unknown shadow color token: "${color}"`)
    }

    return createVanillaExtractTheme(shadowContract, { color: colorContract[color] })
}
