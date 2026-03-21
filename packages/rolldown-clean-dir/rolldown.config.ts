import { defineConfigCliApp } from '@aak-core/rolldown'

export default defineConfigCliApp({
  input: {
    cli: 'src/cli.ts',
    index: 'src/index.ts',
  },
  dts: true,
  external: [
    /^rolldown\/?/,
    /^yargs/,
  ],
})
