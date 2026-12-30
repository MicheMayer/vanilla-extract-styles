# @michemayer/vanilla-extract-styles

A collection of useful styles implemented in [@vanilla-extract](https://github.com/vanilla-extract-css/vanilla-extract) aimed at standardizing design principals across repos.

> [!NOTE]
> Beware that this is a es only package at the moment.

## Usage:

## Installation

`npm install @michemayer/vanilla-extract-styles`

### Import styles
Import `sprinkles` and `vars` from the package to use the styles.
(see more details in the [vanilla-extract documentation](https://vanilla-extract.style/documentation/packages/sprinkles/))

```typescript
    import { sprinkles, vars } from '@michemayer/vanilla-extract-styles'

    // ... integrate in code here
```

### Import types
```typescript
    import type { Color } from '@michemayer/vanilla-extract-styles'

    // ... integrate in code here
```

### Use global css reset
Setup a file `global.css.ts` in your source directory.
Import `global.css.ts` in your root source file to apply a css reset.
This reset file is designed to be as little opinionated as possible.

`global.css.ts`:
```typescript
import '@michemayer/vanilla-extract-styles/global/reset.css'

// rest of your implementation
```

### Customize the color contract (optional)
The default color contract works without any configuration. To change the **names** that
`vars.colors`, `sprinkles`, `ColorContract`, and the color theme helpers accept, create
a plain module in your app:

```typescript
// styles.config.ts
export const colorTokens = {
  brandAccent: null,
  onBrand: null,
} satisfies Record<string, null>
```

For Vite, install `vite` and `@vanilla-extract/vite-plugin`, then use the package's
plugin instead of adding `vanillaExtractPlugin` separately:

```sh
npm install -D vite @vanilla-extract/vite-plugin
```

```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import { vanillaExtractStyles } from '@michemayer/vanilla-extract-styles/vite'
import * as config from './styles.config'

export default defineConfig({
  plugins: [
    vanillaExtractStyles({ config }),
  ],
})
```

### Assign values to the color contract
The config defines names only; it does not assign global values. Create a theme with
a value for every configured name and apply its class to an element:

`color-theme.css.ts`:
```typescript
import { themes } from '@michemayer/vanilla-extract-styles'
import type { ColorContract } from '@michemayer/vanilla-extract-styles'

export const colorTheme = themes.colors.createTheme({
  brandAccent: '#6750a4',
  onBrand: '#ffffff',
} satisfies ColorContract)
```

### Set a shadow color
Shadow sizes stay the same across themes. Shadows use `currentColor` by default, and
no particular color token is required. To use a configured `ThemeColor` instead, opt
in with a separate shadow theme:

`shadow-theme.css.ts`:
```typescript
import { themes } from '@michemayer/vanilla-extract-styles'

export const shadowTheme = themes.shadows.createTheme({ color: 'brandAccent' })
```

Apply `shadowTheme` on the same element as the color theme, or on an element inside
it, so the selected token is available. The class works with `vars.shadows` and the
Sprinkles `boxShadow` property.

### Set a typography theme
Typography is handled in a separate theme.

`index.ts`:
```typescript
import { themes } from '@michemayer/vanilla-extract-styles'
import type { TypographyContract } from '@michemayer/vanilla-extract-styles'

export const typographyProperties = {
  primary: {
    fontFamily: 'Verdana',
    fontSize: '100%',
  },
  secondary: {
    fontFamily: 'Roboto',
    fontSize: '100%',
  },
} satisfies TypographyContract;
```

### Load font faces
Import `global/font-faces.css` in your root source file and load custom font-faces.

`index.ts`:
```typescript
import { customFontFaces } from '@michemayer/vanilla-extract-styles/global/font-faces.css'

const fontFaces: FontFace[] = [
    {
        fontFamily: 'Bookman Old Style',
        src: '/fonts/bookman_old_style/bookman_old_style.ttf',
        fontWeight: 'normal',
        fontStyle: 'normal',
        preload: true, // optional, will add a <link rel="preload" ...> to the document head
    },
    {
        fontFamily: 'Harlow Solid',
        src: '/fonts/harlow/harlow-solid.ttf',
        fontWeight: 'normal',
        fontStyle: 'normal',
        preload: true,
    },
] as const

customFontFaces(fontFaces);

// rest of your implementation
```