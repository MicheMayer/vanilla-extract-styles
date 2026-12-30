import { setLightness } from 'polished'
import type { LightnessScale } from '@properties/colors.property'

type ColorValues<ColorName extends string> = {
    [K in `${ColorName}${keyof LightnessScale}`]: string
}

const NUMBER_OF_LIGHTNESS_STEPS = 10

interface Params<ColorName extends string> {
    /** The baseline color whose hue and saturation are used for each shade. */
    baseline: `#${string}`

    /** The name of the color, used to prefix the shades. */
    name: ColorName
}

/**
 * Creates shades with lightness levels from 0% to 100%, in 10% increments.
 *
 * @returns Object with the lightness shades for the given baseline.
 *
 * @example
 * ```ts
 * const colors = createLightnessScale({ baseline: '#55b7f0', name: 'myColor' })
 * colors.myColor000 // '#000000'
 * colors.myColor100 // '#ffffff'
 * ```
 */
export const createLightnessScale = <ColorName extends string>({
    baseline,
    name,
}: Params<ColorName>) => {
    return Object.fromEntries(
        Array.from({ length: NUMBER_OF_LIGHTNESS_STEPS + 1 }, (_, index) => {
            const lightness = index * 10
            const suffix = String(lightness).padStart(3, '0')

            return [
                `${name}${suffix}`,
                setLightness(lightness / 100, baseline),
            ]
        })
    ) as ColorValues<ColorName>
}

export default {
    createLightnessScale,
}