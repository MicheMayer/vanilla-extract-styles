# Storybook demo

The demo replaces the package's theme color names in [styles.config.ts](./styles.config.ts).
The [Vite config](./vite.config.ts) passes the color tokens to `vanillaExtractStyles`.
The plugin writes a TypeScript declaration under `node_modules/@types`. The package
root is not aliased.
The [TypeScript config](./tsconfig.json) includes the generated types explicitly for
compatibility with TypeScript 6.

From the repository root:

```sh
npm run build
npm run build-storybook -w demo
npx tsc --noEmit -p demo/tests/tsconfig.json
npm run storybook -w demo
```
