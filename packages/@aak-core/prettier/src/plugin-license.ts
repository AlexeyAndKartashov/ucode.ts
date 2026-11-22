/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

// import type { Parser/* , Plugin, Printer */ } from 'prettier'
// // import { parsers as babelParsers } from 'prettier/plugins/babel'
// // import { parsers as flowParsers } from 'prettier/plugins/flow'
// // import { parsers as htmlParsers } from 'prettier/plugins/html'
// // import { parsers } from 'prettier-plugin-sh'
// // import { parsers as typescriptParsers } from 'prettier/plugins/typescript'
// // import TrivagoPlugin from '@trivago/prettier-plugin-sort-imports'

// const HEADER = `/*
//  * Copyright 2026 Your Name
//  * Licensed under the Apache License, Version 2.0
//  * apache.org
//  */\n`

// function injectLicenseHeader(text: string): string {
//   if (!text.includes('Licensed under the Apache License')) {
//     return HEADER + text
//   }
//   return text
// }

// // function createParser<T extends Parser<any>>(parser: T): T {
// //   return {
// //     ...parser,
// //     preprocess: (text, options) => {
// //       const modified = injectLicenseHeader(text)
// //       return parser.preprocess?.(modified, options) ?? modified
// //     },
// //   }
// // }

// async function createParser(parserName: string): Promise<Parser<any>> {
//   let trivagoParser: Parser<any>
//   let parser: Parser<any>
//     switch(parserName) {
//       case 'typescript': {
//         parser = (await import('prettier/plugins/typescript')).parsers[parserName]
//         break
//       }
//       case 'babel': {
//         parser = (await import('prettier/plugins/babel')).parsers[parserName]
//         break
//       }
//       case 'flow': {
//         parser = (await import('prettier/plugins/babel')).parsers['babel-flow']
//         break
//       }
//       case 'html':
//       case 'vue': {
//         // Оба парсера берутся из плагина html
//         parser = (await import('prettier/plugins/html')).parsers[parserName]
//         break;
//       }
//       default:
//         throw new Error(`Unknown parser name: ${parserName}`)
//     }

//     try {
//       // @ts-expect-error
//       trivagoParser = (await import('@trivago/prettier-plugin-sort-imports')).default.parsers[parserName]
//     } catch {}

//   return {
//     ...parser,
//     preprocess: (text, options) => {
//       // @ts-expect-error
//       const preprocess = options.plugins?.find(p => (p.name ?? '').includes('@trivago/prettier-plugin-sort-imports'))
//         ? trivagoParser?.preprocess ?? parser?.preprocess
//         : parser?.preprocess

//       const modified = injectLicenseHeader(text)
//       return preprocess?.(modified, options) ?? modified
//     },
//   }
// }

// export default {
//     parsers: {
//         typescript: await createParser('typescript'),
//         babel: await createParser('babel'),
//         flow: await createParser('flow'),
//     }
//   }
