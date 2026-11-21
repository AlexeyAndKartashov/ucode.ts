import { defineConfigUcodeProgram } from '@ucode-ts/rolldown'
// import { basename, extname, join } from 'node:path'
import { defineConfig } from 'rolldown'
import shebang from 'rollup-plugin-shebang-bin'

export default [
  ...['./src/hi.uc.ts', './src/z.uc.ts'].map((input) =>
    defineConfigUcodeProgram({
      input,
      output: {
        dir: 'dist',
      },
    }),
  ),
  // ...['./src/hi.uc.ts', './src/ucode.uc.ts'].map((input) =>
  //   defineConfigUcodeProgram({
  //     input,
  //     output: {
  //       file: join('dist', getDeoptName(input)),
  //     },
  //     shebang: {
  //       include: [join('dist', getDeoptName(input))],
  //     },
  //     // Benchmark-only deoptimization: disabling inlining can expose
  //     // declaration-order failures that the repair plugin cannot always fix.
  //     js2uc: {
  //       optimization: false,
  //     },
  //   }),
  // ),
  ...['./src/hi.ts', './src/z.ts'].map((input) =>
    defineConfig({
      input,
      output: {
        dir: 'dist',
        format: 'esm',

        minify: 'dce-only',
        // minify: true,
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
          include: [input],
        }),
      ],
    }),
  ),
]

// function getDeoptName(input: string) {
//   const outFile = basename(input, extname(input))
//   return basename(outFile, extname(outFile)) + '-deopt' + extname(outFile)
// }
