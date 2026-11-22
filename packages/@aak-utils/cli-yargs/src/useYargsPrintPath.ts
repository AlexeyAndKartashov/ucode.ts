/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KebabCasedProperties } from 'type-fest'
import type { Argv } from 'yargs'
import { formatPath } from '@aak-utils/path'

export interface UseYargsPrintPathOpts {
  printPathStyle?: 'relative' | 'absolute'
  printPathCompat?: 'portable' | 'system' | 'posix'
  printPathCwd?: string
}

export function useYargsPrintPath<T>(yargs: Argv<T>): Argv<T & Required<KebabCasedProperties<UseYargsPrintPathOpts>>> {
  return yargs
    .option('print-path-style', {
      type: 'string',
      choices: ['relative', 'absolute'] as const,
      default: 'relative' as const,
      demandOption: true,
      describe: 'Output path style: relative (src/file.js) or absolute (/home/user/src/file.js)',
    })
    .option('print-path-compat', {
      type: 'string',
      choices: ['portable', 'system', 'posix'] as const,
      default: 'portable' as const,
      describe: 'Output path compatibility (make sense on Windows): portable (D:/), system (D:\\), posix (/d/)',
    })
    .option('print-path-cwd', {
      type: 'string',
      describe: 'Root directory for relative output paths',
      default: process.cwd(),
    })
}

export function yargsPrintPathFormat(str: string, opts?: UseYargsPrintPathOpts): string {
  const { printPathStyle: type = 'relative', printPathCompat: compat = 'portable', printPathCwd: cwd } = opts ?? {}

  return formatPath(str, {
    saveDirectoryMark: true,
    compat,
    cwd,
    type,
  })
}
