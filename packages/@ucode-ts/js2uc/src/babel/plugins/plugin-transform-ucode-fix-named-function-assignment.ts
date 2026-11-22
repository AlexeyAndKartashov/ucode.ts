/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin, ucodePluginVisitors } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixNamedFunctionAssignment: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-named-function-assignment',
    visitor: {
      Program: {
        exit(programPath) {
          programPath.traverse(
            ucodePluginVisitors({
              AssignmentExpression(path) {
                const right = path.get('right')
                if (right.isFunctionExpression() && right.node.id) {
                  right.node.id = null
                }
              },
              VariableDeclarator(path) {
                const init = path.get('init')
                if (init.isFunctionExpression() && init.node.id) {
                  init.node.id = null
                }
              },
            }),
          )
        },
      },
    },
  })
})
