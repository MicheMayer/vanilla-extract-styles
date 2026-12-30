import { vanillaExtractPlugin } from '@vanilla-extract/vite-plugin'
import type { Plugin } from 'vite'
import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { colorTokens as defaultColorTokens } from './config'
import { writeTypeDeclarations } from './typegen'

type VanillaExtractOptions = NonNullable<Parameters<typeof vanillaExtractPlugin>[0]>

export interface StylesConfig {
  colorTokens?: Record<string, null>
}

const defaultTypesFile = 'node_modules/@types/michemayer-vanilla-extract-styles-config/index.d.ts'
const virtualConfig = '\0vanilla-extract-styles:config'

function assertConfigObject(value: unknown, name: 'options' | 'config'): asserts value is object {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    throw new TypeError(`vanillaExtractStyles ${name} must be an object`)
  }
}

export function vanillaExtractStyles(options: {
  config?: StylesConfig
  vanillaExtract?: VanillaExtractOptions
  typesFile?: string
} = {}): Plugin[] {
  assertConfigObject(options, 'options')
  const { config = {}, vanillaExtract, typesFile } = options
  assertConfigObject(config, 'config')
  if (typesFile !== undefined && (typeof typesFile !== 'string' || !typesFile.trim())) {
    throw new TypeError('vanillaExtractStyles typesFile must be a file path')
  }

  const { colorTokens: override } = config
  const colorTokens: Record<string, null> = override === undefined ? defaultColorTokens : override
  const prototype = colorTokens == null ? undefined : Object.getPrototypeOf(colorTokens)
  if (prototype !== Object.prototype && prototype !== null) {
    throw new TypeError('vanillaExtractStyles requires a colorTokens object')
  }
  const colorTokenNames = Object.keys(colorTokens)
  const properties = colorTokenNames.map((name) => {
    if (colorTokens[name] !== null) {
      throw new TypeError(`Color token "${name}" must be null; assign values in a theme`)
    }
    return `[${JSON.stringify(name)}]: null`
  }).join(', ')

  return [
    {
      name: 'vanilla-extract-styles',
      enforce: 'pre',
      config() {
        return {
          optimizeDeps: { exclude: ['@michemayer/vanilla-extract-styles'] },
          resolve: {
            alias: [{
              find: /^@michemayer\/vanilla-extract-styles\/config$/,
              replacement: virtualConfig,
            }],
          },
        }
      },
      configResolved(viteConfig) {
        const filePath = resolve(viteConfig.root, typesFile ?? defaultTypesFile)
        if (typesFile === undefined) mkdirSync(dirname(filePath), { recursive: true })
        writeTypeDeclarations(filePath, colorTokenNames)
      },
      resolveId(source) {
        if (source === virtualConfig) return virtualConfig
      },
      load(id) {
        if (id === virtualConfig) {
          return `export const colorTokens = { ${properties} }`
        }
      },
    },
    ...vanillaExtractPlugin({
      ...vanillaExtract,
      unstable_pluginFilter: (plugin) =>
        plugin.name === 'vanilla-extract-styles' ||
        (vanillaExtract?.unstable_pluginFilter?.(plugin) ?? plugin.name === 'vite-tsconfig-paths'),
    }),
  ]
}
