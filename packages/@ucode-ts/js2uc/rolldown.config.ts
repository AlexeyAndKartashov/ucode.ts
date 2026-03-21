import { defineConfigNodePkg } from '@aak-core/rolldown'
import packageJson from './package.json' with { type: 'json' }

const prodDeps = Object.keys(packageJson.dependencies ?? {})

export default defineConfigNodePkg({
  output: {
    minify: true,
  },
  dts: true,
  // bundle all modules because '@babel/helpers' and '@babel/plugin-transform-destructuring' are patched
  external: prodDeps,
})
