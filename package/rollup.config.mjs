import { globSync } from 'glob'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import typescript from '@rollup/plugin-typescript'
import nodeResolve from '@rollup/plugin-node-resolve'
import distDelete from 'rollup-plugin-delete'
import tscAlias from 'rollup-plugin-tsc-alias';

var outDir = path.resolve(import.meta.dirname, 'dist');
var tsconfigFile = path.resolve(import.meta.dirname, './tsconfig.json');

export default [{
  input: Object.fromEntries(
    globSync([
      `${import.meta.dirname}/src/index.ts`,
      `${import.meta.dirname}/src/config.ts`,
      // A .css.js chunk cannot export the color utility functions to application code.
      `${import.meta.dirname}/src/utils/color.utils.ts`,
      `${import.meta.dirname}/src/**/*.css.ts`,
    ]).map((file) => [
      path.relative(
        `${import.meta.dirname}/src`,
        file.slice(0, file.length - path.extname(file).length)
      ),
      fileURLToPath(new URL(file, import.meta.url)),
    ])
  ),
  output: {
    format: 'es',
    dir: outDir,
    exports: 'named',
    chunkFileNames: (chunkInfo) => {
      if (chunkInfo.name.endsWith('.css')) {
        return '[name].[hash].css.js'
      }
      return '[name].[hash].js'
    },
  },
  external: [
    '@michemayer/vanilla-extract-styles/config',
    '@vanilla-extract/css',
    '@vanilla-extract/recipes',
    '@vanilla-extract/sprinkles',
    'polished'
  ],
  plugins: [
    distDelete({ targets: outDir }),
    nodeResolve(),
    typescript({
      tsconfig: tsconfigFile,
    }),
    tscAlias({ 
      configFile: tsconfigFile,
      outDir: `${outDir}/dts`,
    }),
  ],
}, {
  input: {
    vite: path.resolve(import.meta.dirname, 'src/vite.ts'),
    'default-config': path.resolve(import.meta.dirname, 'src/config.ts'),
  },
  output: {
    format: 'cjs',
    dir: outDir,
    entryFileNames: '[name].cjs',
    exports: 'named',
  },
  external: ['@vanilla-extract/vite-plugin', 'node:fs', 'node:path'],
  plugins: [
    typescript({
      tsconfig: tsconfigFile,
      compilerOptions: {
        declaration: false,
        declarationDir: undefined,
        emitDeclarationOnly: false,
      },
    }),
  ],
}]
