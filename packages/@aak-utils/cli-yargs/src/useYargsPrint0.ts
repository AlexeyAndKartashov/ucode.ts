/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { KebabCasedProperties } from 'type-fest'
import type { Argv } from 'yargs'

export interface UseYargsPrint0Opts {
  print0?: boolean
}

export function useYargsPrint0<T>(yargs: Argv<T>): Argv<T & Required<KebabCasedProperties<UseYargsPrint0Opts>>> {
  return yargs.option('print0', {
    type: 'boolean',
    description: 'Use null delimiter (\\0) instead of newline (\\n)',
    default: false,
  })
}

export function yargsPrint0Log(str: string, opts?: UseYargsPrint0Opts & { isFirst?: boolean }): void {
  const { print0, isFirst } = opts ?? {}

  if (print0) {
    !isFirst && process.stdout.write('\0')
    process.stdout.write(str)
  } else {
    process.stdout.write(`${str}\n`)
  }
}
