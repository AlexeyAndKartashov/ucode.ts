/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { NormalizedOutputOptions, OutputAsset, OutputBundle, OutputChunk } from 'rolldown'
import { getMapFilename } from '@aak-utils/sourcemap'
import convert from 'convert-source-map'

const { fromJSON, mapFileCommentRegex, generateMapFileComment } = convert

export function renameFileWithSourcemap(
  file: OutputChunk | OutputAsset,
  newFileName: string,
  options: Pick<NormalizedOutputOptions, 'sourcemap'>,
  bundle: OutputBundle,
): void {
  const { fileName } = file
  if (newFileName === fileName) return

  if (bundle[newFileName]) {
    throw new Error(`Conflict: Cannot rename "${fileName}" to "${newFileName}" because the target filename already exists in the bundle.`)
  }

  file.fileName = newFileName

  if (!options.sourcemap || options.sourcemap === 'inline' || !('sourcemapFileName' in file) || !file.sourcemapFileName) return

  const sourcemapFile = bundle[file.sourcemapFileName]
  if (!sourcemapFile || sourcemapFile.type !== 'asset' || sourcemapFile.originalFileNames.length) return

  const newSourcemapFileName = getMapFilename(newFileName)

  if (bundle[newSourcemapFileName]) {
    throw new Error(
      `Conflict: Cannot rename "${sourcemapFile.fileName}" to "${newSourcemapFileName}" because the target filename already exists in the bundle.`,
    )
  }

  const converter = fromJSON(sourcemapFile.source.toString())
  converter.setProperty('file', newFileName)

  sourcemapFile.source = converter.toJSON()
  sourcemapFile.fileName = newSourcemapFileName

  if (options.sourcemap !== 'hidden') {
    file.code = file.code.replace(mapFileCommentRegex, generateMapFileComment(newSourcemapFileName))
  }
}
