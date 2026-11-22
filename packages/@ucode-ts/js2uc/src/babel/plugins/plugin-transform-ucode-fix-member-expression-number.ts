/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixMemberExpressionNumber = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-member-expression-number',
    visitor: {
      ObjectProperty({ node }) {
        if (t.isNumericLiteral(node.key)) {
          node.key = t.stringLiteral(`${node.key.value}`)
          node.computed = false
        }
      },
    },
  })
})
