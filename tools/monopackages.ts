#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { formatPath } from '@aak-utils/path'
import { getPackages } from '@manypkg/get-packages'
import chalk from 'chalk'
import { findWorkspaceDir } from 'pkg-types'

const help = process.argv.includes('--help') || process.argv.includes('-h')

const { gray, yellow } = chalk

if (help) {
  const scriptName = formatPath(process.argv[1]!, { type: 'relative' })

  console.warn(
    `
${gray('Usage:')} ${scriptName} ${gray('[options] [cwd]')}

  --help, -h  ${gray('Show this help')}

${gray('Filters:')}
  --public    ${gray('Show public packages')}
  --private   ${gray('Show private packages')}

${gray('Formats:')}
  --null      ${gray('Use null delimiter (\\0) instead of newline (\\n)')}
  --json      ${gray('Use json output instead of lines')}
`.trim(),
  )
} else {
  const showPublic = process.argv.includes('--public')
  const showPrivate = process.argv.includes('--private')
  const asJson = process.argv.includes('--json')
  const nullSep = process.argv.includes('--null')

  const cwd = process.argv.slice(2).find((arg) => !arg.startsWith('-'))

  const showAll = (showPublic && showPrivate) || (!showPublic && !showPrivate)

  const { packages } = await getPackages(cwd || (await findWorkspaceDir()))

  const names = packages
    .filter((pkg) => {
      if (showAll) return true
      if (showPublic && !pkg.packageJson.private) return true
      if (showPrivate && pkg.packageJson.private) return true

      return false
    })
    .map((pkg) => pkg.packageJson.name)

  if (asJson) {
    nullSep && console.warn(yellow('--null ignored'))
    process.stdout.write(JSON.stringify(names))
  } else {
    process.stdout.write(names.join(nullSep ? '\0' : '\n'))
    console.warn(`\n${yellow(names.length)}`)
  }
}
