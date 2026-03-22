import type { Plugin } from 'rolldown'
import { createFilter, type FilterPattern } from 'unplugin-utils'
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
