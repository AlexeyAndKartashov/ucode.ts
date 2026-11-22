/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeAdvancedStripImportAwait: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-advanced-strip-import-await',
    visitor: {
      AwaitExpression(path) {
        const argument = path.get('argument')

        if (argument.isCallExpression() && argument.get('callee').isImport()) {
          path.replaceWith(argument.node)
          return
        }

        throw path.buildCodeFrameError(
          `Ucode runtime does not support async/await or Promises. ` +
            `The only allowed usage of 'await' is before a dynamic 'import()', ` +
            `which is transformed into a synchronous module load.`,
        )
      },

      Function(path) {
        if (path.node.async) {
          throw path.buildCodeFrameError(`Async functions are not supported in ucode. All operations in ucode are synchronous.`)
        }
      },
    },
  })
})
