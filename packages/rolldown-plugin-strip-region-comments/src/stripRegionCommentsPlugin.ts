/*
 * Copyright (c) 2026 AlexeyAndKartashov
 * SPDX-License-Identifier: Apache-2.0
 */
import type { Plugin } from 'rolldown'
import { type FilterPattern, createFilter } from 'unplugin-utils'
import { stripRegionComments } from './stripRegionComments.ts'

export type StripRegionCommentsPluginOptions = {
  include?: FilterPattern
  exclude?: FilterPattern
}

export function stripRegionCommentsPlugin(opts?: StripRegionCommentsPluginOptions): Plugin {
  const { include = null, exclude = null } = opts ?? {}
  const filter = createFilter(include, exclude)

  return {
    name: 'strip-region-comments',

    async renderChunk(code, chunk, outputOptions) {
      if (!filter(chunk.fileName)) return null

      return stripRegionComments(code, {
        sourcemap: !!outputOptions.sourcemap,
      })
    },
  }
}
