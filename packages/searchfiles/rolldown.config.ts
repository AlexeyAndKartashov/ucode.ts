import { defineConfig } from 'rolldown'

const { raw } = String

const modulesPath = raw`[.\/]`
const modulesPathAbsoluteWindows = raw`[a-zA-Z]:[\\\/]`
const customEmbeddedModules = raw`@aak-core\/`

const EXTERNAL_RE = new RegExp(`^(?!(?:${modulesPath}|${modulesPathAbsoluteWindows}|${customEmbeddedModules}))`)

export default defineConfig({
  input: './src/index.ts',
  external: EXTERNAL_RE,
  output: {
    dir: './dist',
    // cleanDir: true,
    sourcemap: true,
    // preserveModules: true,
  },
  treeshake: true,
  tsconfig: true,
})
