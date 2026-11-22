/*
 * Copyright (c) 2026 AlexeyAndKartashov
 * SPDX-License-Identifier: Apache-2.0
 */
import MagicString, { type SourceMap } from 'magic-string'

export function stripRegionComments(magicString: MagicString): MagicString
export function stripRegionComments(code: string): { code: string; map: null }
export function stripRegionComments(code: string, opts?: { sourcemap: boolean; fileName?: string }): { code: string; map: SourceMap }
export function stripRegionComments(
  code: MagicString | string,
  opts?: { sourcemap: boolean; fileName?: string },
): MagicString | { code: string; map: SourceMap | null } {
  if (code instanceof MagicString) {
    return strip(code)
  }

  const { sourcemap, fileName } = opts ?? {}

  const ms = strip(new MagicString(code))

  return {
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

const commentRegionRE = /\/\/#region.*\n/g
const commentEndregionRE = /\/\/#endregion.*\n?/g

function strip(ms: MagicString): MagicString {
  return ms.replaceAll(commentRegionRE, '').replaceAll(commentEndregionRE, '')
}
