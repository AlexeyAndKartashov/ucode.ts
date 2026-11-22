/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { declare } from '@babel/helper-plugin-utils'
import { getUcmNameFromFilePath } from '@ucode-ts/dts4ucm'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeAdvancedRequirePathToModuleName: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-advanced-require-path-to-module-name',
    visitor: {
      CallExpression(path) {
        const callee = path.get('callee')
        if (!callee.isIdentifier({ name: 'require' })) return

        const arg = path.get('arguments.0')

        if (!arg || !arg.isStringLiteral()) return

        const original = arg.node.value

        if (original.startsWith('/') || original.startsWith('..')) {
          throw path.buildCodeFrameError(
            [
              `Ucode 'require()' does not support absolute or parent-relative ('../') paths.`,
              `Use paths relative to current directory ('./') or ucm-names ('module.name').`,
            ].join(' '),
          )
        }

        arg.node.value = getUcmNameFromFilePath(original)
      },
    },
  })
})
