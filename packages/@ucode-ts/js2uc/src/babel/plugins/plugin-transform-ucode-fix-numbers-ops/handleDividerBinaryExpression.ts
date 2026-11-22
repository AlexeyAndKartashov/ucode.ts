/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { type NodePath, types as t } from '@babel/core'
import template from '@babel/template'
import { getGlobalHelperId, injectGlobalHelper } from '../utils/globalHelpers.ts'
import { HelperName } from './consts.ts'
import { isExpressionHasNumberResult } from './isExpressionHasNumberResult.ts'
import type { PluginState } from './types.ts'

type OperatorDivider = '/'
type OperatorRemainder = '%'

export function handleDividerBinaryExpression(path: NodePath<t.BinaryExpression>, state: PluginState): void {
  const { operator } = path.node
  if (!isDividerOperator(operator) && !isRemainderOperator(operator)) return

  const left = path.get('left')
  const right = path.get('right')

  if (!left.isExpression() || !right.isExpression()) return

  let helperId = getGlobalHelperId(HelperName.d2iIfPsbl, state)
  const isInsideHelper = !!helperId && !!path.findParent((p) => p.isFunctionDeclaration({ id: helperId }))
  if (isInsideHelper) return

  const leftType = isExpressionHasNumberResult(left, state)
  const rightType = isExpressionHasNumberResult(right, state)

  if (isRemainderOperator(operator) && leftType === 'int' && rightType === 'int') {
    return
  }

  helperId = injectGlobalHelper(path, state, HelperName.d2iIfPsbl, (id) => buildToIntHelper({ NAME: id }))

  const zeroDbl = t.numericLiteral(0.0)
  zeroDbl.extra = {
    rawValue: 0,
    raw: '0.0',
  }

  const newNode = t.callExpression(helperId, [
    t.binaryExpression(
      operator,
      (() => {
        if (isDividerOperator(operator) && leftType !== 'double' && rightType !== 'double') {
          return t.binaryExpression('+', t.cloneNode(path.node.left, true), zeroDbl)
        }

        return t.cloneNode(path.node.left, true)
      })(),
      t.cloneNode(path.node.right, true),
    ),
  ])

  if (path.parentPath?.isParenthesizedExpression()) {
    const parent = path.parentPath
    parent.replaceWith(newNode)
    parent.skip()
  } else {
    path.replaceWith(newNode)
    path.skip()
  }
}

function isDividerOperator(arg: string): arg is OperatorDivider {
  return arg === '/'
}

function isRemainderOperator(arg: string): arg is OperatorRemainder {
  return arg === '%'
}

const buildToIntHelper = template.statement(
  `
function %%NAME%%(x) {
  return x % 1 == 0 ? int(x) : x
}
  `.trim(),
)
