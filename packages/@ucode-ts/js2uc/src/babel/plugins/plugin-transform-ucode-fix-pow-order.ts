/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixPowOrder: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-fix-pow-order',
    visitor: {
      BinaryExpression: {
        exit(path) {
          if (
            path.node.operator === '**' &&
            path.parent.type === 'BinaryExpression' &&
            path.parent.operator === '**' &&
            path.key === 'right'
          ) {
            path.replaceWith(t.parenthesizedExpression(path.node))
          }
        },
      },
    },
  })
})
