/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import MagicString, { type SourceMap } from 'magic-string'

const declareRe = /\bdeclare\s+/g

export function dts4ucm(
  fileName: string,
  code: string,
  sourcemap: boolean = false,
): {
  ucmName: string
  code: string
  map: SourceMap | null
} {
  const ucmName = getUcmNameFromFilePath(fileName)

  const ms = new MagicString(code)

  ms.replaceAll(declareRe, '')
  ms.indent('  ')
  ms.prepend(`declare module '${ucmName}' {\n`)
  ms.append(`\n}`)
  ms.prepend(`/// <reference types="@types-ucode/ucode" />\n\n`)

  return {
    ucmName,
    code: ms.toString(),
    map:
      sourcemap ?
        ms.generateMap({
          hires: true,
          file: fileName,
          source: fileName,
          includeContent: true,
        })
      : null,
  }
}

const leadDotSlashRe = /^\.\//
const tsExtRe = /(?:\.d)?\.[cm]?ts$/
const jsExtRe = /\.[cm]?js$/
const ucodeExtRe = /\.uc(?:ode)?$/

export function getUcmNameFromFilePath(fileName: string): string {
  const ucm = fileName.replace(leadDotSlashRe, '').replace(tsExtRe, '').replace(jsExtRe, '').replace(ucodeExtRe, '').replaceAll('/', '.')

  if (!isValidUcmName(ucm)) {
    throw new Error(
      [
        `Invalid ucode's module name: "${fileName}". After normalization: "${ucm}".`,
        `Ucode's 'require' only supports alphanumeric characters, dots and underscores.`,
      ].join(' '),
    )
  }

  return ucm
}

const ucmNameRE = /^[a-zA-Z0-9._]+$/
export const isValidUcmName = (name: string): boolean => ucmNameRE.test(name)

export function getIndexDtsContent(dtsFileNames: string[]): string {
  return dtsFileNames.map((file) => `/// <reference path="${file}" />`).join('\n')
}
