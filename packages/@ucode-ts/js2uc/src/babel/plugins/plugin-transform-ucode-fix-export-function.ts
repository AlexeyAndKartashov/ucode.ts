/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixExportFunction = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-export-function',
    visitor: {
      ExportNamedDeclaration(path) {
        if (t.isFunctionDeclaration(path.node.declaration)) {
          path.insertAfter(t.emptyStatement())
        }
      },

      ExportDefaultDeclaration(path) {
        const declaration = path.get('declaration')

        if (declaration.isFunctionDeclaration()) {
          const { node } = declaration
          // generating name if function is anonymous
          node.id ||= path.scope.generateUidIdentifier('defaultExportFunction')

          // from: `export default function() {}`
          // to: `function defaultExportFunction_() {}; export default defaultExportFunction_;`
          path.insertBefore(node)
          path.replaceWithMultiple([t.emptyStatement(), t.exportDefaultDeclaration(node.id)])
          path.skip()
        }
      },
    },
  })
})
