#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import yargs, { type Options } from "yargs";
import { hideBin } from "yargs/helpers";
import { fsSearch } from "./searchFiles.ts";

type YargsOptions = { [key: string]: Options }

export const example = '"glob/**/pattern" "!ignore/file/**/*.pattern" --ignore="**/ignore_pattern/**" --ignore-file=.gitignore --ignore=!**/unignore/**'

const opts = {
  ignore: {
    array: true,
    string: true,
    requiresArg: true,
    describe: 'glob pattern for ignore files',
  },
  'ignore-file': {
    array: true,
    string: true,
    requiresArg: true,
    describe: 'path or url to file with ignore patterns (similar to .gitignore syntax)',
  },
  'print-absolute': {
    boolean: true,
    describe: 'print absolute path instead of relative',
  },
  concurrency: {
    number: true,
    requiresArg: true,
    describe: 'maximum number of concurrent requests to read directories.',
  }
} as const satisfies YargsOptions

export const options: YargsOptions = opts

// print0
if (import.meta.main) {
  const { _: patterns, ...argv } = yargs(hideBin(process.argv))
    .usage(`Usage: $0 ${example}`)
    .demandCommand(1)
    .parserConfiguration({
      'greedy-arrays': false,
    })
    .options({
      ...opts,
      'print0': {
        boolean: true,
        describe: `print '\\0' instead '\\n' as lines separator`,
      }
    })
    .scriptName('searchfiles')
    .parseSync()

  let isFirstLoggedItem = true

  for await (const file of fsSearch({
    patterns: (patterns ?? []).map(String),
    ...argv,
  })) {
    if (argv.print0) {
      !isFirstLoggedItem && process.stdout.write('\0')
      process.stdout.write(file)

      isFirstLoggedItem = false
    } else {
      console.log(file)
    }
  }
}
