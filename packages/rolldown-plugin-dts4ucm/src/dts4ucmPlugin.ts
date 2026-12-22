/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { SourceMap } from 'magic-string'
import type { Plugin } from 'rolldown'
import { isNonNullable } from '@aak-core/_'
import { joinContentAndSourcemap, mergeSourceMaps, splitContentAndSourcemap } from '@aak-utils/sourcemap'
import { dts4ucm, getIndexDtsContent } from '@ucode-ts/dts4ucm'
import { createFilter } from 'unplugin-utils'

export type Dts4UcmPluginOptions = {
  /** @default true */
  indexDts?: boolean | string
}

const INDEX_DTS_DEFAULT = `index.d.ts`
const DTS_EXT_RE = /\.d\.[cm]?ts$/

export function dts4ucmPlugin(options?: Dts4UcmPluginOptions): Plugin {
  const include = DTS_EXT_RE
  const exclude = null
  const filter = createFilter(include, exclude)

  return {
    name: 'dts4ucm',

    generateBundle(outputOptions, bundle) {
      const dtsFileNames: string[] = []

      for (const file of Object.values(bundle)) {
        if (!filter(file.fileName) || file.type === 'asset') continue

        const dtsFile = file

        dtsFileNames.push(dtsFile.fileName)

        let code = dtsFile.code
        let sourceMap: null | SourceMap | ReturnType<typeof mergeSourceMaps> =
          dtsFile.map ? { ...dtsFile.map, sources: dtsFile.map.sources.filter(isNonNullable) } : null

        const result = dts4ucm(
          dtsFile.fileName,
          splitContentAndSourcemap(code).content, // remove sourcemap comment
          !!outputOptions.sourcemap,
        )

        code = result.code

        if (outputOptions.sourcemap) {
          sourceMap = mergeSourceMaps([result.map, sourceMap])

          let sourcemapFile = dtsFile.sourcemapFileName ? bundle[dtsFile.sourcemapFileName] : null
          sourcemapFile = sourcemapFile?.type === 'asset' ? sourcemapFile : null

          switch (outputOptions.sourcemap) {
            case true: {
              code = joinContentAndSourcemap({
                content: code,
                sourceMap,
                sourceMapFileName: dtsFile.sourcemapFileName,
              })
              if (sourcemapFile) {
                sourcemapFile.source = sourceMap.toString()
              }
              break
            }
            case 'inline': {
              code = joinContentAndSourcemap({ content: code, sourceMap })
              break
            }
            case 'hidden': {
              if (sourcemapFile) {
                sourcemapFile.source = sourceMap.toString()
              }
              break
            }
            default: {
              const never: never = outputOptions.sourcemap
              return never
            }
          }
        }

        dtsFile.code = code
      }

      if (options?.indexDts ?? true) {
        let indexDtsFileName = typeof options?.indexDts === 'string' ? options.indexDts : INDEX_DTS_DEFAULT
        indexDtsFileName = !DTS_EXT_RE.test(indexDtsFileName) ? `${indexDtsFileName}.d.ts` : indexDtsFileName

        this.emitFile({
          type: 'asset',
          fileName: indexDtsFileName,
          source: getIndexDtsContent(dtsFileNames),
        })
      }
    },
  }
}
