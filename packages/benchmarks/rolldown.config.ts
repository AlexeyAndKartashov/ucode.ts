import { defineConfigUcodeApp } from '@ucode-ts/rolldown'
import { defineConfig } from 'rolldown'
import shebang from 'rollup-plugin-shebang-bin'

export default [
  defineConfigUcodeApp({
    input: './src/z.uc.ts',
    output: {
      dir: 'dist',
    },
  }),
  defineConfig({
    input: './src/z.ts',
    output: {
      dir: 'dist',
      format: 'esm',
      minify: 'dce-only',
      minifyInternalExports: false,
      externalLiveBindings: false,
      sourcemap: false,
      polyfillRequire: false,
    },
    treeshake: true,
    platform: 'node',
    tsconfig: true,
    plugins: [
      shebang({
        shebang: '#!/usr/bin/env node',
        preserve: false,
        include: ['./src/z.ts'],
      }),
    ],
  }),
]
