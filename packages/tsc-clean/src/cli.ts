#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import * as ts from 'typescript'
import { useYargsConcurrency, useYargsPrint0, useYargsPrintPath, yargsPrint0Log, yargsPrintPathFormat } from '@aak-utils/cli-yargs'
import { pipe } from 'remeda'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'
import { collectEntries, tscCleanIterable } from './tsc-clean.ts'

const argv = await pipe(
  yargs(hideBin(process.argv))
    .option('project', {
      alias: 'p',
      type: 'string',
      description: 'Path to `tsconfig` file',
      defaultDescription: 'nearest `tsconfig.json`',
      default: () => ts.findConfigFile(process.cwd(), ts.sys.fileExists, 'tsconfig.json') ?? null,
    })
    .option('dry', {
      type: 'boolean',
      description: 'Show what would be deleted without actually deleting',
      default: false,
    })
    .option('verbose', {
      type: 'boolean',
      description: 'Print deleted files and directories',
      default: false,
    }),
  useYargsConcurrency,
  useYargsPrintPath,
  useYargsPrint0,
)
  .help()
  .version()
  .parse()

const configPath = typeof argv.project === 'function' ? argv.project() : argv.project

if (!configPath) {
  console.error('No `tsconfig.json` configuration file found.')
  process.exit(1)
} else if (argv.dry) {
  try {
    const entries = collectEntries(configPath)
    entries.forEach((entry, idx) => logEntry(entry, !idx))
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  }
} else {
  const { concurrency } = argv

  let hasErrors = false
  let idx = 0
  for await (const { entry, error } of tscCleanIterable(configPath, {
    concurrency,
  })) {
    logEntry(entry, !idx++)
    if (error) {
      hasErrors = true
      console.error(error.message)
    }
  }

  if (hasErrors) {
    process.exit(1)
  }
}

function logEntry(entry: string, isFirst: boolean) {
  const { print0, verbose } = argv

  if (verbose) {
    const formatted = yargsPrintPathFormat(entry, argv)

    yargsPrint0Log(formatted, { print0, isFirst })
  }
}
