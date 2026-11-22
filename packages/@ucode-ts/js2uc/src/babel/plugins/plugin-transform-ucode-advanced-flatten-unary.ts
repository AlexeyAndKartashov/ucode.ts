/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeAdvancedFlattenUnary = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-advanced-flatten-unary',
    visitor: {
      UnaryExpression(path) {
        const { operator: op1 } = path.node
        if (!isArithmeticOperator(op1)) return

        let innerPath: NodePath<t.Expression> = path.get('argument')

        if (innerPath.isParenthesizedExpression()) {
          innerPath = innerPath.get('expression')
        }

        if (innerPath.isUnaryExpression() && isArithmeticOperator(innerPath.node.operator)) {
          const { operator: op2 } = innerPath.node

          const nextOperator = op1 === op2 ? '+' : '-'

          path.replaceWith(t.unaryExpression(nextOperator, innerPath.node.argument, true))
        }
      },
    },
  })
})

function isArithmeticOperator(op: t.UnaryExpression['operator']): op is '+' | '-' {
  return op === '+' || op === '-'
}
