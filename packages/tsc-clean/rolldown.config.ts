import { defineConfigCliApp } from '@aak-core/rolldown'
import packageJson from './package.json' with { type: 'json' }

const prodDeps = Object.keys(packageJson.dependencies ?? {})
const peerDeps = Object.keys(packageJson.peerDependencies ?? {})

export default defineConfigCliApp({
  input: {
    cli: 'src/cli.ts',
    index: 'src/index.ts',
  },
  dts: true,
  external: [
    ...prodDeps,
    ...peerDeps,
    /^yargs/,
  ],
})
