/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IsNever, IsUnknown, Maybe, MaybePromise, TUnknownObject } from '@aak-core/types'
import { isThenable } from '@aak-core/_'
import convert from 'convert-source-map'

type SourceMap = TUnknownObject
type SourceMapFileName = Maybe<string>

type SourceMapWriter<Filename extends SourceMapFileName, SM extends SourceMap> = (
  sourcemapFileName: Filename,
  sourcemap: SM,
) => MaybePromise<void>

type Splitted = {
  content: string
  sourceMap: SourceMap
  sourceMapFileName?: SourceMapFileName
}
// prettier-ignore
type IsWriterAsync<T> =
  T extends (...args: unknown[]) => infer Returned
    ? Returned extends Promise<unknown>
      ? true
      : false
    : false

// prettier-ignore
type IsNonUnknownNonNullable<T> = IsUnknown<T> extends true
  ? false
  : IsNever<NonNullable<T>> extends true
    ? false
    : true

export function joinContentAndSourcemap<
  const Data extends Splitted,
  Writer extends SourceMapWriter<NonNullable<Data['sourceMapFileName']>, NonNullable<Data['sourceMap']>>,
>(
  data: Data,
  // prettier-ignore
  ...args: IsNonUnknownNonNullable<Data['sourceMapFileName']> extends true
    ? [sourceMapWriter?: Writer]
    : []
): IsWriterAsync<Writer> extends true ? Promise<string> : string
export function joinContentAndSourcemap<
  const Data extends Splitted,
  Writer extends SourceMapWriter<NonNullable<Data['sourceMapFileName']>, NonNullable<Data['sourceMap']>>,
>(
  data: Data,
  // prettier-ignore
  ...args: IsNonUnknownNonNullable<Data['sourceMapFileName']> extends true
    ? [sourceMapWriter?: Writer]
    : []
): MaybePromise<string> {
  const { content, sourceMap, sourceMapFileName } = data
  const writer = args[0] ?? null

  let contentWithoutSourcemapComment = content
  contentWithoutSourcemapComment = convert.removeComments(contentWithoutSourcemapComment)
  contentWithoutSourcemapComment = convert.removeMapFileComments(contentWithoutSourcemapComment)
  contentWithoutSourcemapComment = contentWithoutSourcemapComment.trimEnd()

  if (sourceMapFileName) {
    const result = `${contentWithoutSourcemapComment}\n${convert.generateMapFileComment(sourceMapFileName)}`

    const writeResult = writer?.(sourceMapFileName, sourceMap)

    return isThenable(writeResult) ? writeResult.then(() => result) : result
  }

  return `${contentWithoutSourcemapComment}\n${convert.fromObject(sourceMap).toComment()}`
}
