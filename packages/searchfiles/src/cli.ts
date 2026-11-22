#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import {
  useYargsConcurrency,
  useYargsCwd,
  useYargsPrint0,
  useYargsPrintPath,
  yargsPrint0Log,
  yargsPrintPathFormat,
} from '@aak-utils/cli-yargs'
import { type FastGlobOptions, type SearchOptions, search } from '@aak-utils/fs-search'
import { rmSync } from 'node:fs'
import { pipe } from 'remeda'
import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'

const DEFAULT_IGNORE = ['.git']

export const example = `'glob/**/pattern' '!ignore/file/**/*.pattern' --ignore='**/ignore_pattern/**' --ignore-file=.gitignore --ignore='!**/unignore/**'`

const argv = await pipe(
  yargs(hideBin(process.argv))
    // Keep the literal `--no-ignore-defaults` name instead of parsing it as a negation
    .parserConfiguration({ 'boolean-negation': false })
    .option('ignore', {
      type: 'string',
      description: 'Ignore glob',
    })
    .option('ignore-file', {
      type: 'string',
      description: 'Path to file with ignore patterns in .gitignore syntax',
    })
    .option('no-ignore-defaults', {
      type: 'boolean',
      description: `Ignore defaults ("${DEFAULT_IGNORE.join('", "')}")`,
    })
    .option('only-files', {
      type: 'boolean',
      default: false,
      description: 'Search files only',
    })
    .option('delete', {
      type: 'boolean',
      description: 'Delete found',
      default: false,
    })
    .option('dry', {
      type: 'boolean',
      description: 'Dry run',
      default: false,
    }),
  useYargsCwd,
  useYargsPrintPath,
  useYargsPrint0,
  useYargsConcurrency,
)
  .usage(`Usage: $0 ${example}`)
  .demandCommand(1)
  .help()
  .version()
  .parse()

const { _: pattern, ignore, noIgnoreDefaults, onlyFiles, delete: isDelete, dry: isDryRun, ...rest } = argv

const searchOpts: SearchOptions = {
  pattern: pattern.map(String),
  ignore: [...(noIgnoreDefaults ? [] : DEFAULT_IGNORE), ...(ignore ?? [])],
  ...rest,
}

const globOpts: FastGlobOptions = {
  onlyFiles,
}

let idx = 0
for await (const entry of search(searchOpts, globOpts)) {
  if (isDelete && !isDryRun) {
    rmSync(entry, { recursive: true, force: true })
  }
  logEntry(entry, !idx++)
}

function logEntry(entry: string, isFirst: boolean) {
  const { print0 } = argv
  const formatted = yargsPrintPathFormat(entry, argv)

  yargsPrint0Log(formatted, { print0, isFirst })
}
