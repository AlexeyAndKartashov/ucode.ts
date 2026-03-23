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

export const example = `'glob/**/pattern' '!ignore/file/**/*.pattern' --ignore='**/ignore_pattern/**' --ignore-file=.gitignore --ignore='!**/unignore/**'`

const argv = await pipe(
  yargs(hideBin(process.argv))
    .option('ignore', {
      type: 'string',
      description: 'Ignores glob',
    })
    .option('ignore-file', {
      type: 'string',
      description: 'Path to file with ignores globs in .gitignore syntax',
    })
    .option('only-files', {
      type: 'boolean',
      default: false,
      description: 'Search files only',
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

const { _: pattern, onlyFiles, ...rest } = argv

const searchOpts: SearchOptions = {
  pattern: pattern.map(String),
  ...rest,
}

const globOpts: FastGlobOptions = {
  onlyFiles,
}

let idx = 0
for await (const entry of search(searchOpts, globOpts)) {
  logEntry(entry, !idx++)
}

function logEntry(entry: string, isFirst: boolean) {
  const { print0 } = argv
  const formatted = yargsPrintPathFormat(entry, argv)

  yargsPrint0Log(formatted, { print0, isFirst })
}
