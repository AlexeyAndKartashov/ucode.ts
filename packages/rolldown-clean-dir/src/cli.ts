#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { useYargsConcurrency, useYargsPrint0, useYargsPrintPath, yargsPrint0Log, yargsPrintPathFormat } from '@aak-utils/cli-yargs'
import { pipe } from 'remeda'
import { findConfigSync } from 'rolldown-find-config'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'
import { collectEntries, rolldownCleanDirIterable } from './rolldown-clean-dir.ts'

const argv = await pipe(
  yargs(hideBin(process.argv))
    .option('config', {
      alias: 'c',
      type: 'string',
      description: 'Path to `rolldown.config.(ts|js|mts|mjs|cts|cjs)` file.',
      defaultDescription: '`rolldown.config.*` in cwd',
      default: () => findConfigSync(),
    })
    .option('dry', {
      type: 'boolean',
      description: 'Show what would be deleted without actually deleting',
      default: false,
    })
    .option('verbose', {
      alias: 'v',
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

const configPath = typeof argv.config === 'function' ? argv.config() : argv.config

if (!configPath) {
  console.error('No `rolldown.config.*` configuration file found.')
  process.exit(1)
} else if (argv.dry) {
  try {
    const entries = await collectEntries(configPath)
    entries.forEach((entry, idx) => logEntry(entry, !idx))
  } catch (err) {
    console.error(err instanceof Error ? err.message : String(err))
    process.exit(1)
  }
} else {
  const { concurrency } = argv

  let hasErrors = false
  let idx = 0
  for await (const { entry, error } of rolldownCleanDirIterable(configPath, {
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
