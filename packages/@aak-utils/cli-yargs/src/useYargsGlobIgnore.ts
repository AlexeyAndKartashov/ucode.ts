/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KebabCasedProperties } from 'type-fest'
import type { Argv } from 'yargs'

export interface UseYargsGobIgnoreOpts {
  ignore?: string[]
  ignoreFile?: string[]
}

// export const UseYargsSearchExample = '"glob/**/pattern" "!ignore/file/**/*.pattern" --ignore="**/ignore_pattern/**" --ignore-file=.gitignore --ignore=!**/ignore_pattern/unignore'

export function useYargsGlobIgnore<T>(yargs: Argv<T>): Argv<T & Required<KebabCasedProperties<UseYargsGobIgnoreOpts>>> {
  // return useYargsConcurrency(yargs)
  // .usage(`Usage: $0 ${UseYargsSearchExample}`)
  // .demandCommand(1)
  return yargs
    .option('ignore', {
      array: true,
      string: true,
      requiresArg: true,
      describe: 'glob pattern for ignore files',
      default: [] as string[],
    })
    .option('ignore-file', {
      array: true,
      string: true,
      requiresArg: true,
      describe: 'path or url to file with ignore patterns (similar to .gitignore syntax)',
      default: [] as string[],
    })
}

// export interface YargsSearchOpts extends UseYargsFsSearchOpts {
//   cwd?: string
// }

// export function yargsSearch(pattern: MaybeArray<string>, opts: YargsFsSearchOpts, globOpts?: Parameters<typeof fsSearch>[1]): ReturnType<typeof fsSearch> {
//   const {
//     cwd,
//     ignore,
//     ignoreFile,
//     concurrency,
//   } = opts

//   return fsSearch({
//     pattern,
//     cwd,
//     ignore,
//     ignoreFile,
//     concurrency,
//   }, globOpts)
// }
