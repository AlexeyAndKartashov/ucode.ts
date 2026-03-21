import { defineConfig } from 'rolldown'
// import shebang from 'rollup-plugin-shebang-bin'
import { internal } from 'rolldown-external-internal'
import { defineConfigUcodeProgram, defineConfigUcodeLibRequirable, defineConfigUcodeLibModule, defineConfigUcodeProgramRequirable } from '@ucode-ts/rolldown'
import { paths } from 'rolldown-plugin-paths'

import fs from 'fs/promises'
await fs.mkdir('dist', { recursive: true })

export default defineConfig([
  defineConfigUcodeProgram({
    input: './src/wizard.ts',
    external: internal([
      '[:relatives:]',
      '!./generators/nginx.uc.ts',
    ]),
    // treeshake: {
    //   // // Это отключает генерацию #region аннотаций
    //   moduleSideEffects: false,
    //   // // Если используется последняя версия, проверь также этот флаг:
    //   annotations: false,
    //   commonjs: true,
    // },
    // plugins: [
    //   shebang({
    //     include: './src/wizard.ts',
    //     preserve: false,
    //     shebang: '#!/usr/bin/env ucode'
    //   }),
    // ],
  }),
  defineConfigUcodeProgramRequirable({
    input: './src/generators/nginx.uc.ts',
    external: internal('[:relatives:]'),
    output: {
      dir: './dist/generators',
    },
  }),

  // defineConfigUcodeProgram({
  //   input: './src/wizard.ts',
  //   external: 'loudash',
  //   platform: 'node',
  //   // external: './generators/nginx.uc.ts',
  //   // external: internal([
  //   //   '[:relatives:]',
  //   //   '!./generators/nginx.uc.ts',
  //   // ]),
  //   // dts: {
  //   //   sourcemap: true,
  //   //   // oxc: false,
  //   //   // tsconfig: './tsconfig.pkg.json',
  //   //   // oxc: true,
  //   // //   // sourcemap: 'inline',
  //   // },
  //   // dts4ucm: {
  //   //   // indexDts: true,
  //   // },
  //   // resolve: {
  //   //   alias: Object.fromEntries(
  //   //     Object.entries(replacements).map(([from, to]) => [from, `\0${from}`])
  //   //   )
  //   //   // alias: {
  //   //   //   './generators/nginx.uc.ts': false
  //   //   // },
  //   // },
  //   plugins: [
  //     // paths({
  //     //   './generators/nginx.uc.ts': './nginx.uc',
  //     // }),
  //   //   {
  //   //     name: 'path-replace',
  //   //     resolveId(source, importer) {
  //   //       switch(source) {
  //   //         case './generators/nginx.uc.ts':
  //   //           return false
  //   //         default:
  //   //           return null
  //   //       }
  //   //       // console.log('source, importer', source, importer)
  //   //       // if (source === './specific-module' && importer.includes('target-file')) {
  //   //       //   return './src/replacement-module.js'; // Возвращаем новый путь
  //   //       // }
  //   //       // return null; // Передаем управление стандартному резолверу
  //   //     }
  //   //   }
  //   ],
  //   output: {
  //     // paths: Object.fromEntries(
  //     //   Object.entries(replacements).map(([from, to]) => [`\0${from}`, to])
  //     // )
  //     // paths(id) {
  //     //   console.log('id', id)
  //     //   return id
  //     // },
  //     // paths(id) {
  //     //   return id.startsWith('\0')
  //     //     ? replacements[id.slice(1)] ?? null
  //     //     : null
  //     //   // console.log('id', id)
  //     //   // switch(true) {
  //     //   //   case id === 'loudash':
  //     //   //     console.log('id', id)
  //     //   //     return 'ludash'
  //     //   //   case normalize(id).endsWith('generators/nginx.uc.ts'):
  //     //   //     return './asdasdasdasd'
  //     //   //   default:
  //     //   //     return null
  //     //   // }
  //     // },
  //     // sourcemap: false,
  //     // sourcemap: true,
  //     // preserveModules: true,
  //     // sourcemap: 'inline',
  //     // format: 'esm',
  //     // format: 'cjs',
  //     // dir: 'dist/dir'
  //   },
  //   // dts: false,
  //   // dts: true,
  //   // dts4ucm: {
  //   //   indexdts: true
  //   // }
  //   // plugins: [
  //   //   {
  //   //     name: 'test',
  //   //     generateBundle(options, bundle) {
  //   //       console.log('bundle', bundle)
  //   //     },
  //   //   }
  //   // ],
  // }),
  // defineUcodeModuleConfig({
  //   dts: false,
  //   input: './src/loudash.uc.ts',
  //   external: internal('[:relatives:]'),
  // }),
  // defineUcodeModuleConfig({
  //   input: './src/loudash.uc.ts',
  //   external: internal('[:relatives:]'),
  //   output: {
  //     format: 'esm',
  //   },
  //   dts: {
  //     emitDtsOnly: true,
  //     tsconfig: './tsconfig.pkg.json',
  //   },
  // }),
  // defineUcodeAppConfig({
  //   input: './src/wizard.ts',
  //   external: internal([
  //     '[:relatives:]',
  //     '!./generators/nginx.uc.ts',
  //   ]),
  //   // treeshake: {
  //   //   // // Это отключает генерацию #region аннотаций
  //   //   moduleSideEffects: false,
  //   //   // // Если используется последняя версия, проверь также этот флаг:
  //   //   annotations: false,
  //   //   commonjs: true,
  //   // },
  //   plugins: [
  //     shebang({
  //       include: './src/wizard.ts',
  //       preserve: false,
  //       shebang: '#!/usr/bin/env ucode'
  //     }),
  //   ],
  // }),
  // defineUcodeModuleConfig({
  //   input: './src/generators/nginx.uc.ts',
  //   external: internal('[:relatives:]'),
  //   output: {
  //     dir: './dist/generators',
  //   },
  // }),
])
