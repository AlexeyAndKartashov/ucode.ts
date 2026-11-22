/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { isNonNullable } from '@aak-core/_'
import { type NodePath, types as t } from '@babel/core'
import template from '@babel/template'
import { injectGlobalHelper } from '../utils/globalHelpers.ts'
import { HelperName } from './consts.ts'
import { isExpressionHasNumberResult } from './isExpressionHasNumberResult.ts'
import type { PluginState } from './types.ts'

type OperatorStrictEqual = '===' | '!=='
type OperatorLooseEqual = '==' | '!='

export function handleEqualityBinaryExpression(path: NodePath<t.BinaryExpression>, state: PluginState): void {
  const { operator } = path.node

  if (!isEqualOperator(operator)) return

  const left = path.get('left')
  const right = path.get('right')

  if (!left.isExpression() || !right.isExpression()) return

  const leftNumType = isExpressionHasNumberResult(left, state)
  const rightNumType = isExpressionHasNumberResult(right, state)

  switch (true) {
    case !leftNumType || !rightNumType:
      return

    case leftNumType === 'int' && rightNumType === 'int':
    case leftNumType === 'double' && rightNumType === 'double':
      path.node.operator = OpStrictByLoose[operator as OperatorLooseEqual] ?? operator
      break

    case (leftNumType === true || leftNumType === 'int' || leftNumType === 'double') &&
      (rightNumType === true || rightNumType === 'int' || rightNumType === 'double'):
      path.node.operator = OpLooseByStrict[operator as OperatorStrictEqual] ?? operator
      break

    default: {
      if (isLooseEqualOperator(operator)) return

      const helperId = injectGlobalHelper(path, state, HelperName.looseEqIfNums, (id) => buildComparisionHelper({ NAME: id }))

      const leftNode = left.isParenthesizedExpression() ? left.node.expression : left.node
      const rightNode = right.isParenthesizedExpression() ? right.node.expression : right.node

      const leftNodeTypeCall = t.isIdentifier(leftNode) || t.isLiteral(leftNode) ? t.callExpression(t.identifier('type'), [leftNode]) : null
      const rightNodeTypeCall =
        t.isIdentifier(rightNode) || t.isLiteral(rightNode) ? t.callExpression(t.identifier('type'), [rightNode]) : null

      const newNode = t.callExpression(
        helperId,
        [
          t.booleanLiteral(operator === '==='),
          leftNode,
          rightNode,
          leftNodeTypeCall || rightNodeTypeCall ? (leftNodeTypeCall ?? t.nullLiteral()) : null,
          rightNodeTypeCall,
        ].filter(isNonNullable),
      )

      if (path.parentPath?.isParenthesizedExpression()) {
        const parent = path.parentPath
        parent.replaceWith(newNode)
        parent.skip()
      } else {
        path.replaceWith(newNode)
        path.skip()
      }
    }
  }
}

const OpLooseByStrict: Readonly<Record<OperatorStrictEqual, OperatorLooseEqual>> = {
  '===': '==',
  '!==': '!=',
}

const OpStrictByLoose: Readonly<Record<OperatorLooseEqual, OperatorStrictEqual>> = {
  '==': '===',
  '!=': '!==',
}

export function isEqualOperator(op: string): op is OperatorStrictEqual | OperatorLooseEqual {
  return isStrictEqualOperator(op) || isLooseEqualOperator(op)
}

function isStrictEqualOperator(op: string): op is OperatorStrictEqual {
  return op === '===' || op === '!=='
}

function isLooseEqualOperator(op: string): op is OperatorLooseEqual {
  return op === '==' || op === '!='
}

const buildComparisionHelper = template.statement(
  `
function %%NAME%%(eq, l, r, tl, tr) {
  const tL = tl ?? type(l);
  const tR = tr ?? type(r);
  /* js2uc-ignore */
  if (tL === tR) return eq ? l === r : l !== r;
  /* js2uc-ignore */
  if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
  /* js2uc-ignore */
  return eq ? l === r : l !== r;
}
  `.trim(),
  { preserveComments: true },
)
