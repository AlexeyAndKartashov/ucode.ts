#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import yargs from 'yargs'
import { hideBin } from 'yargs/helpers'
import {
  useYargsPrintPath,
  yargsPrintPathFormat,
  useYargsCwd,
  useYargsConcurrency,
  useYargsPrint0,
  yargsPrint0Log,
} from '@aak-utils/cli-yargs'
import { search, type FastGlobOptions, type SearchOptions } from '@aak-utils/fs-search'
import { pipe } from 'remeda'
import { rmSync } from 'node:fs'

const DEFAULT_IGNORE = ['.git']

export const example = `'glob/**/pattern' '!ignore/file/**/*.pattern' --ignore='**/ignore_pattern/**' --ignore-file=.gitignore --ignore='!**/unignore/**'`

const argv = await pipe(
  yargs(hideBin(process.argv))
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
      description: `No ignore defaults ("${DEFAULT_IGNORE.join('", "')}")`,
      default: false,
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

const { _: pattern, ignore, onlyFiles, delete: isDelete, dry: isDryRun, ...rest } = argv

const searchOpts: SearchOptions = {
  pattern: pattern.map(String),
  ignore: [...DEFAULT_IGNORE, ...(ignore ?? [])],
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
