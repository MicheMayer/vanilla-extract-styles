import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, utimesSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { after, test } from 'node:test'
import { setTimeout as delay } from 'node:timers/promises'
import { build, createLogger, createServer, resolveConfig } from 'vite'
import { vanillaExtractStyles } from '@michemayer/vanilla-extract-styles/vite'

const demoRoot = fileURLToPath(new URL('../../demo/', import.meta.url))
const configPath = resolve(demoRoot, 'styles.config.ts')
const packageRoot = fileURLToPath(new URL('../dist/index.js', import.meta.url))
const defaultConfig = fileURLToPath(new URL('../dist/default-config.cjs', import.meta.url))
const generatedTypePath = 'node_modules/@types/michemayer-vanilla-extract-styles-config/index.d.ts'
const scratch = mkdtempSync(fileURLToPath(new URL('./types/.typegen-', import.meta.url)))
const typesFile = resolve(scratch, 'custom.generated.d.ts')
const tsc = createRequire(import.meta.url).resolve('typescript/bin/tsc')
const ts = createRequire(import.meta.url)('typescript')
const packageDir = fileURLToPath(new URL('../', import.meta.url))
const colorTokens = {
  primaryOneDefault: null,
  primaryOneLight: null,
  secondaryDefault: null,
  textDefault: null,
}

after(() => rmSync(scratch, { recursive: true, force: true }))

function checkTypes(fixture, declaration) {
  execFileSync(process.execPath, [
    tsc, '--noEmit', '--strict', '--skipLibCheck', '--target', 'ES2023',
    '--module', 'NodeNext', '--moduleResolution', 'NodeNext',
    resolve(packageDir, 'tests/types', fixture), declaration,
  ], { cwd: packageDir, stdio: 'pipe' })
}

test('exposes the object as config and preserves existing Vite options', async () => {
  let consumerPluginConfigs = 0
  const server = await createServer({
    root: demoRoot,
    configFile: false,
    plugins: [
      {
        name: 'consumer-plugin',
        enforce: 'pre',
        config: () => { consumerPluginConfigs++ },
        resolveId: (source) =>
          source === '@michemayer/vanilla-extract-styles/config' ? configPath : undefined,
      },
      vanillaExtractStyles({
        config: { colorTokens },
        typesFile,
        vanillaExtract: { unstable_pluginFilter: ({ name }) => name === 'consumer-plugin' },
      }),
    ],
    optimizeDeps: { exclude: ['other-package'] },
    resolve: { alias: { '@example': configPath } },
    server: { middlewareMode: true },
    logLevel: 'silent',
  })

  try {
    const resolveId = (id) => server.pluginContainer.resolveId(id)
    assert.deepEqual(
      (await server.ssrLoadModule('@michemayer/vanilla-extract-styles/config')).colorTokens,
      colorTokens,
    )
    assert.equal((await resolveId('@michemayer/vanilla-extract-styles/default-config')).id, defaultConfig)
    assert.equal((await resolveId('@michemayer/vanilla-extract-styles')).id, packageRoot)
    assert.equal((await resolveId('@example')).id, configPath)
    assert.ok(server.config.optimizeDeps.exclude.includes('other-package'))
    assert.ok(server.config.optimizeDeps.exclude.includes('@michemayer/vanilla-extract-styles'))

    const result = await server.transformRequest('/stories/Button.css.ts')
    assert.ok(result?.code.includes('export'))
    const cssPaths = [...result.code.matchAll(/import ['"]([^'"]+\.vanilla\.css)['"]/g)]
      .map((match) => match[1])
    const css = (await Promise.all(cssPaths.map((path) => server.transformRequest(path))))
      .map((module) => module?.code)
      .join('\n')
    assert.doesNotMatch(css, /:root\b/)
    assert.match(css, /primaryOneLight/)
    assert.match(css, /:hover/)
    assert.ok(consumerPluginConfigs >= 2)
  } finally {
    await server.close()
  }
})

test('rejects invalid config objects', () => {
  assert.throws(
    () => vanillaExtractStyles('invalid'),
    /options must be an object/,
  )
  assert.throws(
    () => vanillaExtractStyles({ config: './styles.config.ts' }),
    /config must be an object/,
  )
  assert.throws(
    () => vanillaExtractStyles({ config: null }),
    /config must be an object/,
  )
  assert.throws(
    () => vanillaExtractStyles({ config: { colorTokens: null } }),
    /requires a colorTokens object/,
  )
  assert.throws(
    () => vanillaExtractStyles({ config: { colorTokens: { accent: '#6750a4' } } }),
    /Color token "accent" must be null/,
  )
  assert.throws(
    () => vanillaExtractStyles({ config: { colorTokens: new Map() } }),
    /requires a colorTokens object/,
  )
  assert.throws(
    () => vanillaExtractStyles({ typesFile: '' }),
    /typesFile must be a file path/,
  )
})

test('uses default colors when config or colorTokens is omitted', async () => {
  const { colorTokens: defaults } = createRequire(import.meta.url)(
    '@michemayer/vanilla-extract-styles/default-config',
  )

  for (const options of [undefined, {}, { config: {} }, { config: { colorTokens: undefined } }]) {
    const server = await createServer({
      root: scratch,
      configFile: false,
      plugins: [vanillaExtractStyles(options)],
      server: { middlewareMode: true },
      logLevel: 'silent',
    })

    try {
      assert.deepEqual(
        (await server.ssrLoadModule('@michemayer/vanilla-extract-styles/config')).colorTokens,
        defaults,
      )
    } finally {
      await server.close()
    }
  }
  checkTypes('default-colors.test.ts', resolve(scratch, generatedTypePath))
})

test('allows config objects to extend the defaults in Node', async () => {
  const { colorTokens: defaults } = createRequire(import.meta.url)(
    '@michemayer/vanilla-extract-styles/default-config',
  )
  const extended = { ...defaults, customAccent: null }
  const server = await createServer({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({ config: { colorTokens: extended }, typesFile })],
    server: { middlewareMode: true },
    logLevel: 'silent',
  })

  try {
    assert.deepEqual(
      (await server.ssrLoadModule('@michemayer/vanilla-extract-styles/config')).colorTokens,
      extended,
    )
  } finally {
    await server.close()
  }
})

test('extracts CSS using the configured color keys in a production build', async () => {
  const result = await build({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({
      config: { colorTokens },
      vanillaExtract: { identifiers: 'debug' },
      typesFile,
    })],
    build: {
      write: false,
      rollupOptions: { input: resolve(demoRoot, 'stories/Button.css.ts') },
    },
    logLevel: 'silent',
  })
  const css = result.output
    .filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
    .map((entry) => entry.source.toString())
    .join('\n')

  assert.doesNotMatch(css, /:root\b/)
  assert.match(css, /primaryOneLight/)
  assert.match(css, /:hover/)
  assert.doesNotMatch(css, /standard000/)
})

test('emits color values only in an explicit theme class', async () => {
  const result = await build({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({
      vanillaExtract: { identifiers: 'debug' },
      typesFile,
    })],
    build: {
      write: false,
      rollupOptions: { input: fileURLToPath(new URL('./types/color-theme.css.ts', import.meta.url)) },
    },
    logLevel: 'silent',
  })
  const css = result.output
    .filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
    .map((entry) => entry.source.toString())
    .join('\n')

  assert.match(css, /\.[^{]+\{[^}]*#e6e6e6/i)
  assert.doesNotMatch(css, /:root\b/)
})

test('uses a configured shadow color with a currentColor fallback', async () => {
  const result = await build({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({
      config: { colorTokens: { brandAccent: null } },
      vanillaExtract: { identifiers: 'debug' },
      typesFile,
    })],
    build: {
      write: false,
      cssMinify: false,
      rollupOptions: { input: fileURLToPath(new URL('./types/shadow-theme.css.ts', import.meta.url)) },
    },
    logLevel: 'silent',
  })
  const css = result.output
    .filter((entry) => entry.type === 'asset' && entry.fileName.endsWith('.css'))
    .map((entry) => entry.source.toString())
    .join('\n')

  const alias = css.match(/(--[\w-]+):\s*var\((--[\w-]*brandAccent[\w-]*)\)/)
  assert.ok(alias, 'the shadow theme aliases the selected color variable')
  const [, shadowVar, themeColorVar] = alias
  assert.match(css, new RegExp(`${themeColorVar}:\\s*#6750a4`))
  assert.match(css, new RegExp(`box-shadow:\\s*0px 0px 0\\.2px var\\(${shadowVar},\\s*currentColor\\)`))
  assert.doesNotMatch(css, /:root\b/)
})

test('extracts CSS using the default color keys when config is omitted', async () => {
  const result = await build({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({ vanillaExtract: { identifiers: 'debug' }, typesFile })],
    build: {
      write: false,
      rollupOptions: { input: fileURLToPath(new URL('../dist/sprinkles.css.js', import.meta.url)) },
    },
    logLevel: 'silent',
  })

  assert.ok(result.output.some((entry) =>
    entry.type === 'asset' &&
    entry.fileName.endsWith('.css') &&
    /standard000/.test(entry.source.toString())
  ))
})

test('generates and updates types for custom and empty contracts', async () => {
  const configure = (tokens) => resolveConfig({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({ config: { colorTokens: tokens }, typesFile })],
  }, 'serve')

  await configure(colorTokens)
  checkTypes('configured-colors.test.ts', typesFile)

  const oldTime = new Date('2000-01-01T00:00:00Z')
  utimesSync(typesFile, oldTime, oldTime)
  await configure(colorTokens)
  assert.equal(statSync(typesFile).mtimeMs, oldTime.getTime())

  await configure({})
  assert.doesNotMatch(readFileSync(typesFile, 'utf8'), /primaryOneDefault/)
  checkTypes('empty-colors.test.ts', typesFile)
})

test('discovers generated types without shadowing the installed package', async () => {
  const project = mkdtempSync(resolve(demoRoot, '.types-consumer-'))
  try {
    writeFileSync(resolve(project, 'color-types.ts'), readFileSync(resolve(packageDir, 'tests/types/configured-colors.test.ts')))
    writeFileSync(resolve(project, 'tsconfig.json'), JSON.stringify({
      compilerOptions: {
        noEmit: true,
        strict: true,
        skipLibCheck: true,
        target: 'ES2023',
        module: 'NodeNext',
        moduleResolution: 'NodeNext',
        typeRoots: ['./node_modules/@types'],
        types: ['michemayer-vanilla-extract-styles-config'],
      },
      files: ['./color-types.ts'],
    }))
    await resolveConfig({
      root: project,
      configFile: false,
      plugins: [vanillaExtractStyles({ config: { colorTokens } })],
    }, 'build')
    execFileSync(process.execPath, [tsc, '-p', project], { cwd: project, stdio: 'pipe' })
  } finally {
    rmSync(project, { recursive: true, force: true })
  }
})

test('does not overwrite a non-generated declaration', async () => {
  const existing = resolve(scratch, 'existing.d.ts')
  writeFileSync(existing, 'user content')
  await assert.rejects(resolveConfig({
    root: demoRoot,
    configFile: false,
    plugins: [vanillaExtractStyles({ typesFile: existing })],
  }, 'serve'), /Refusing to overwrite non-generated file/)
  assert.equal(readFileSync(existing, 'utf8'), 'user content')

  const project = resolve(scratch, 'conflicting-project')
  const defaultFile = resolve(project, generatedTypePath)
  mkdirSync(resolve(project, 'node_modules/@types/michemayer-vanilla-extract-styles-config'), { recursive: true })
  writeFileSync(defaultFile, 'user content')
  await assert.rejects(resolveConfig({
    root: project,
    configFile: false,
    plugins: [vanillaExtractStyles()],
  }, 'serve'), /Refusing to overwrite non-generated file/)
  assert.equal(readFileSync(defaultFile, 'utf8'), 'user content')
})

test('discovers generated types after TypeScript starts', async () => {
  const projectRoot = resolve(scratch, 'late-types-project')
  mkdirSync(projectRoot)
  writeFileSync(
    resolve(projectRoot, 'color-types.ts'),
    readFileSync(resolve(packageDir, 'tests/types/configured-colors.test.ts')),
  )
  const tsconfig = resolve(projectRoot, 'tsconfig.json')
  writeFileSync(tsconfig, JSON.stringify({
    compilerOptions: {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: 'ES2023',
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
    },
    files: ['./color-types.ts'],
  }))
  let diagnostics = []
  const host = ts.createWatchCompilerHost(
    tsconfig, {}, ts.sys, ts.createSemanticDiagnosticsBuilderProgram, () => {}, () => {},
  )
  host.afterProgramCreate = (builder) => {
    diagnostics = ts.getPreEmitDiagnostics(builder.getProgram())
  }
  const watch = ts.createWatchProgram(host)
  try {
    assert.ok(diagnostics.length > 0)
    await resolveConfig({
      root: projectRoot,
      configFile: false,
      plugins: [vanillaExtractStyles({ config: { colorTokens } })],
    }, 'serve')
    const deadline = Date.now() + 10000
    while (diagnostics.length > 0) {
      if (Date.now() > deadline) throw new Error('TypeScript did not discover the generated types')
      await delay(50)
    }
  } finally {
    watch.close()
  }
})

test('generates types during Vite startup, config reload, and build', async () => {
  const projectRoot = resolve(scratch, 'vite-project')
  mkdirSync(projectRoot)
  const configFile = resolve(projectRoot, 'vite.config.mjs')
  const tokensFile = resolve(projectRoot, 'tokens.mjs')
  writeFileSync(configFile, `
    import { vanillaExtractStyles } from '@michemayer/vanilla-extract-styles/vite'
    import { colorTokens } from './tokens.mjs'
    export default ({ command, mode }) => ({
      plugins: [vanillaExtractStyles({ config: { colorTokens:
        command === 'build' && mode === 'staging'
          ? { buildAccent: null }
          : colorTokens
      } })]
    })
  `)
  writeFileSync(tokensFile, 'export const colorTokens = { primaryOneDefault: null, primaryOneLight: null }')
  writeFileSync(resolve(projectRoot, 'entry.js'), 'export const value = true')
  const typeTest = resolve(projectRoot, 'color-types.ts')
  const tsconfig = resolve(projectRoot, 'tsconfig.json')
  writeFileSync(tsconfig, JSON.stringify({
    compilerOptions: {
      noEmit: true,
      strict: true,
      skipLibCheck: true,
      target: 'ES2023',
      module: 'NodeNext',
      moduleResolution: 'NodeNext',
    },
    files: ['./color-types.ts'],
  }))
  const verifyProjectTypes = (fixture) => {
    writeFileSync(typeTest, readFileSync(resolve(packageDir, 'tests/types', fixture)))
    execFileSync(process.execPath, [tsc, '-p', tsconfig], { cwd: projectRoot, stdio: 'pipe' })
  }
  const generated = resolve(projectRoot, generatedTypePath)
  assert.equal(existsSync(generated), false)
  let markRestarted
  const restarted = new Promise((resolve) => { markRestarted = resolve })
  const logger = createLogger('silent')
  logger.info = (message) => {
    if (message.includes('server restarted.')) markRestarted()
  }
  const server = await createServer({
    root: projectRoot,
    configFile,
    customLogger: logger,
    server: { host: '127.0.0.1', port: 0 },
  })
  let watch
  try {
    await server.listen()
    assert.ok(server.httpServer.listening)
    verifyProjectTypes('configured-colors.test.ts')
    let diagnostics = []
    const host = ts.createWatchCompilerHost(
      tsconfig, {}, ts.sys, ts.createSemanticDiagnosticsBuilderProgram, () => {}, () => {},
    )
    host.afterProgramCreate = (builder) => {
      diagnostics = ts.getPreEmitDiagnostics(builder.getProgram())
    }
    watch = ts.createWatchProgram(host)
    assert.equal(diagnostics.length, 0)
    const deadline = Date.now() + 10000
    while (!server.watcher.getWatched()[projectRoot]?.includes('tokens.mjs')) {
      if (Date.now() > deadline) throw new Error('Vite did not watch the config dependency')
      await delay(50)
    }
    writeFileSync(tokensFile, 'export const colorTokens = {}')
    await Promise.race([
      restarted,
      delay(10000, undefined, { ref: false }).then(() => {
        throw new Error('Vite did not restart after config change')
      }),
    ])
    assert.doesNotMatch(readFileSync(generated, 'utf8'), /primaryOneDefault/)
    const diagnosticsDeadline = Date.now() + 10000
    while (diagnostics.length === 0) {
      if (Date.now() > diagnosticsDeadline) throw new Error('TypeScript did not detect the regenerated types')
      await delay(50)
    }
    verifyProjectTypes('empty-colors.test.ts')
  } finally {
    watch?.close()
    await server.close()
  }

  const alternateRoot = resolve(projectRoot, 'alternate-root')
  mkdirSync(alternateRoot)
  await build({
    root: alternateRoot,
    configFile,
    mode: 'staging',
    logLevel: 'silent',
    build: { write: false, rollupOptions: { input: resolve(projectRoot, 'entry.js') } },
  })
  const buildTypes = readFileSync(resolve(alternateRoot, generatedTypePath), 'utf8')
  assert.match(buildTypes, /"buildAccent": null/)
  assert.doesNotMatch(buildTypes, /primaryOneDefault/)
})
