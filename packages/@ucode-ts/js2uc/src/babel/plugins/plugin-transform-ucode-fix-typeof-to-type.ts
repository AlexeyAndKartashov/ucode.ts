/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixTypeofToType = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-typeof-to-type',
    visitor: {
      UnaryExpression(path) {
        if (path.node.operator !== 'typeof') return

        path.replaceWith(t.callExpression(t.identifier('type'), [path.node.argument]))
      },
    },
  })
})
