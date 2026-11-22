/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { GLOBAL_ID } from './plugin-transform-ucode-fix-numbers-ops/consts.ts'
import { getMemberExpressionsPropertyName } from './plugin-transform-ucode-fix-numbers-ops/getMemberExpressionsPropertyName.ts'
import { handleDividerBinaryExpression } from './plugin-transform-ucode-fix-numbers-ops/handleDividerBinaryExpression.ts'
import { handleEqualityBinaryExpression } from './plugin-transform-ucode-fix-numbers-ops/handleEqualityBinaryExpression.ts'
import type { PluginState } from './plugin-transform-ucode-fix-numbers-ops/types.ts'
import { ucodePlugin, ucodePluginVisitors } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixNumbersOperations = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin<PluginState>({
    name: 'transform-ucode-fix-numbers-operations',
    pre() {
      this.globalPropertiesAssigmentExpressions = new Map()
      this.globalPropertiesTypes = new Map()
    },
    visitor: {
      Program: {
        enter(path, state) {
          let hasUnknownProps = false

          path.traverse(
            ucodePluginVisitors({
              AssignmentExpression: (path) => {
                if (hasUnknownProps) return
                const left = path.node.left

                if (t.isMemberExpression(left) && t.isIdentifier(left.object, { name: GLOBAL_ID })) {
                  const { operator } = path.node
                  if (operator !== '=' && operator !== '??=') {
                    hasUnknownProps = true
                    return
                  }

                  const propName = getMemberExpressionsPropertyName(left)
                  if (!propName) {
                    hasUnknownProps = true
                    return
                  }

                  const propPaths = state.globalPropertiesAssigmentExpressions.get(propName) ?? []
                  propPaths.push(path.get('right'))
                  state.globalPropertiesAssigmentExpressions.set(propName, propPaths)
                }
              },
            }),
          )

          if (hasUnknownProps) {
            state.globalPropertiesAssigmentExpressions.clear()
          }
        },
      },
      BinaryExpression: {
        exit(path, state) {
          return handleDividerBinaryExpression(path, state) ?? handleEqualityBinaryExpression(path, state)
        },
      },
    },
  })
})
