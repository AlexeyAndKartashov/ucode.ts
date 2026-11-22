/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IsEqual, Maybe, MaybePromise, TUnknownObject } from '@aak-core/types'
import { isThenable } from '@aak-core/_'
import convert, { type SourceMapConverter } from 'convert-source-map'

type SourceMap = Maybe<string | TUnknownObject>

type SourceMapLoader = (sourcemapFileName: string) => MaybePromise<SourceMap>

type Result<SM extends SourceMap> = {
  content: string
  sourceMap: SM
  sourceMapFileName: Maybe<string>
}

// prettier-ignore
type IsLoaderAsync<T> =
  IsEqual<T, SourceMapLoader> extends true
    ? false
    : T extends (...args: unknown[]) => infer Returned
      ? IsLoaderAsync<Returned>
      : Promise<unknown> extends T
        ? T extends TUnknownObject
          ? false
          : true
        : false

type InferLoaderReturnedSourceMap<L extends SourceMapLoader> = Awaited<ReturnType<L>>

export function splitContentAndSourcemap<
  Loader extends SourceMapLoader,
  SourceMapInfered extends InferLoaderReturnedSourceMap<Loader>,
  Res extends Result<Exclude<SourceMapInfered | SourceMap, string>>,
>(content: string, sourceMapLoader?: SourceMap | Loader): IsLoaderAsync<Loader> extends false ? Res : Promise<Res>
export function splitContentAndSourcemap<
  Loader extends SourceMapLoader,
  SourceMapInfered extends InferLoaderReturnedSourceMap<Loader>,
  Res extends Result<Exclude<SourceMapInfered | SourceMap, string>>,
>(content: string, sourceMapLoader?: SourceMap | Loader): MaybePromise<Res> {
  let sourceMapFileName: string | null = null
  let converter: SourceMapConverter | null = null

  return loadSourceMap()

  function loadSourceMap(): MaybePromise<Res> {
    if (!sourceMapLoader) {
      return onSourceMapLoaded(null)
    } else if (typeof sourceMapLoader === 'string') {
      return onSourceMapLoaded(convert.fromJSON(sourceMapLoader))
    } else if (typeof sourceMapLoader !== 'function') {
      return onSourceMapLoaded(convert.fromObject(sourceMapLoader))
    } else {
      converter = convert.fromSource(content)
      if (converter) {
        // isInlineSourcemap = true
        return onSourceMapLoaded(converter)
      } else {
        converter = convert.fromMapFileSource(
          content,
          // @ts-expect-error overload mismatch
          (sourcemapFileName) => {
            sourceMapFileName = sourcemapFileName
            const originalSourceMapFromFile = sourceMapLoader(sourcemapFileName)

            // prettier-ignore
            return isThenable(originalSourceMapFromFile)
              ? originalSourceMapFromFile.then(onSourcemapFileLoaded)
              : onSourcemapFileLoaded(originalSourceMapFromFile)

            function onSourcemapFileLoaded(loadedSourcemap: SourceMap): string {
              // prettier-ignore
              return !loadedSourcemap
                ? ''
                : typeof loadedSourcemap === 'string'
                  ? loadedSourcemap
                  : JSON.stringify(loadedSourcemap)
            }
          },
        )

        // prettier-ignore
        return isThenable(converter)
          ? converter.then(c => onSourceMapLoaded(c?.sourcemap ? c : null))
          : onSourceMapLoaded(converter?.sourcemap ? converter : null)
      }
    }
  }

  function onSourceMapLoaded(converter: Maybe<SourceMapConverter>): Res {
    const sourceMap = converter ? converter.toObject() : null
    let contentWithoutSourcemapComment = content
    contentWithoutSourcemapComment = convert.removeComments(contentWithoutSourcemapComment)
    contentWithoutSourcemapComment = convert.removeMapFileComments(contentWithoutSourcemapComment)

    return {
      content: contentWithoutSourcemapComment,
      sourceMap,
      sourceMapFileName,
    } as Res
  }
}
