import { breakpoints } from '@properties/breakpoints.property'
import type { Breakpoint } from '@properties/breakpoints.property'
import { prefersColorScheme } from '@properties/color-scheme.property'

/** Object with mediaQueries corresponding to breakpoints */
export const screenSizeQuery = Object
    .entries(breakpoints)
    .filter(([key]) => key !== 'xs')
    .reduce(
        (acc, [key, value]) => ({
            ...acc,
            [key]: `screen and (min-width: ${value})`,
        }),
        {} as Record<Exclude<Breakpoint, 'xs'>, string>
    )

export const prefersColorSchemeQuery = Object
    .entries(prefersColorScheme)
    .reduce(
        (acc, [key, value]) => ({
            ...acc,
            [key]: `screen and (prefers-color-scheme: ${value})`,
        }),
        {} as Record<keyof typeof prefersColorScheme, string>
    )