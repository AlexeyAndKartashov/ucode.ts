/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray, TUnknownObject } from '@aak-core/types'
import type {
  DecodedSourceMap,
  EncodedSourceMap,
  Options as OptionsRemapping,
  SourceMapInput,
  SourceMap as SourceMapRemapping,
} from '@jridgewell/remapping'
import type { SourceMap as SourceMapMagicString } from 'magic-string'
import { isNonNullable } from '@aak-core/_'
import remapping from '@jridgewell/remapping'

export type SourceMap = Omit<SourceMapRemapping, 'mappings'> & {
  mappings: EncodedSourceMap['mappings']
}

export type Options = Omit<OptionsRemapping, 'decodedMappings'>

export function mergeSourceMaps(
  sourceMaps: MaybeArray<SourceMapInput | DecodedSourceMap | SourceMapMagicString | TUnknownObject | null | undefined>,
  options?: Options,
): SourceMap {
  const maps = [sourceMaps].flat().filter(isNonNullable) as SourceMapInput[]

  const finalMap = remapping(maps, () => null, options) as SourceMap

  let earliestMap = maps[maps.length - 1]
  earliestMap = typeof earliestMap === 'string' ? (JSON.parse(earliestMap) as DecodedSourceMap) : earliestMap

  if (earliestMap?.file) {
    finalMap.file = earliestMap.file
  }

  if (earliestMap?.sources?.[0]) {
    finalMap.sources = earliestMap.sources
  }

  if (earliestMap?.sourcesContent && !finalMap.sourcesContent) {
    finalMap.sourcesContent = earliestMap.sourcesContent
  }

  return finalMap
}
