/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { trim } from 'es-toolkit'
import type { PreventPluginState } from './types.ts'

const ArithmeticOperators = new Set<t.BinaryExpression['operator']>([
  '+',
  '-',
  '*',
  '/',
  '%',
  '**',
  '&',
  '|',
  '>>',
  '>>>',
  '<<',
  '^',
  /* "==", "===", "!=", "!==", "in", "instanceof", ">", "<", ">=", "<=", "|>" */
])

function isUnaryArithmetic(path: NodePath<t.UnaryExpression>): boolean {
  return path.node.operator === '+' || path.node.operator === '-'
}

export function deoptNum(path: NodePath<t.NumericLiteral>, state: PreventPluginState): void {
  const [inserted] = path.replaceWith(t.binaryExpression('+', path.node, getZeroId(path, state)))
  inserted.skip()
}

export function isDeoptedNumNode(path: NodePath, zeroVarIdName: string): boolean {
  return (
    !!zeroVarIdName &&
    t.isBinaryExpression(path.node, { operator: '+' }) &&
    // (t.isNumericLiteral(path.node.left) || t.isIdentifier(path.node.left)) &&
    t.isIdentifier(path.node.right, { name: zeroVarIdName })
  )
}

export function getNumFromDeopted(path: NodePath, zeroVarIdName: string): t.NumericLiteral | null {
  if (
    !(
      !!zeroVarIdName &&
      t.isBinaryExpression(path.node, { operator: '+' }) &&
      // (t.isNumericLiteral(path.node.left) || t.isIdentifier(path.node.left)) &&
      t.isNumericLiteral(path.node.left) &&
      t.isIdentifier(path.node.right, { name: zeroVarIdName })
    )
  )
    return null

  return t.cloneNode(path.node.left, true, true)
}

export function hideNum(path: NodePath<t.NumericLiteral>, state: PreventPluginState): void {
  const raw = path.node.extra?.['raw'] as string
  if (!raw) return

  const hiddenNumVarId = injectHiddenNumIdSafety(raw, path, state)
  const [inserted] = path.replaceWith(hiddenNumVarId)
  inserted.skip()

  // const programPath = path.scope.getProgramParent().path as NodePath<t.Program>
  // programPath.scope.crawl()
}

export function isHiddenNumNode(path: NodePath, zeroVarIdName: string): boolean {
  return (
    !!zeroVarIdName &&
    t.isUnaryExpression(path.node, { operator: '+' }) &&
    t.isParenthesizedExpression(path.node.argument) &&
    t.isLogicalExpression(path.node.argument.expression, { operator: '||' }) &&
    t.isIdentifier(path.node.argument.expression.left, { name: zeroVarIdName }) &&
    t.isStringLiteral(path.node.argument.expression.right)
  )
}

export function getNumFromHidden(path: NodePath, zeroVarIdName: string): t.NumericLiteral | null {
  if (
    !(
      !!zeroVarIdName &&
      t.isUnaryExpression(path.node, { operator: '+' }) &&
      t.isParenthesizedExpression(path.node.argument) &&
      t.isLogicalExpression(path.node.argument.expression, { operator: '||' }) &&
      t.isIdentifier(path.node.argument.expression.left, { name: zeroVarIdName }) &&
      t.isStringLiteral(path.node.argument.expression.right)
    )
  )
    return null

  const numStrNode = path.node.argument.expression.right

  const raw = numStrNode.extra?.['raw']
  if (typeof raw !== 'string') return null

  const value = Number(path.node.argument.expression.right.value)
  const node = t.numericLiteral(value)
  node.extra = {
    rawValue: value,
    raw: trim(raw, ["'", '"']),
  }

  return node
}

export function isPure(path: NodePath): boolean {
  if (path.isPure() || path.isIdentifier()) {
    return true
  }

  if (path.isUnaryExpression()) {
    return isPure(path.get('argument'))
  }

  if (path.isParenthesizedExpression()) {
    return isPure(path.get('expression'))
  }

  if (path.isBinaryExpression()) {
    return [path.get('left'), path.get('right')].every(isPure)
  }

  return false
}

const doubleAssertionStmtRe = /\.0*$/

/**
 * Some numbers will be simplified by rolldown (oxc):
 *
 * `0.9` -> `.9`
 * `-0.9` -> `-.9`
 * `1.0` -> `1`
 * `0.0` -> `0`
 * `1000` -> `1e3`
 * `let num = 12.34; print(num);` -> `print(12.34);`
 * `const num = 12.34; print(num);` -> `print(12.34);`
 * `print(0.1 + 0.2);` -> `print(0.30000000000000004);`
 * `print(1 >> 1);` -> `print(0);`
 *
 * so we need to prevent those transformations
 */
export function isNumNeedsToBeHidden(path: NodePath<t.NumericLiteral>): boolean {
  const raw = path.node.extra?.['raw'] as string
  if (!raw) return false

  const { value } = path.node

  const isDouble = raw.includes('.')
  if (isDouble) {
    return isDouble && (value > -1 || value < 1 || doubleAssertionStmtRe.test(raw))
  }

  if (value === 0) return false

  if (!Number.isFinite(value)) return false

  if (value % 10 === 0) return true

  const bigInt = BigInt(value)
  return bigInt < Number.MIN_SAFE_INTEGER || bigInt > Number.MAX_SAFE_INTEGER
}

export function isNumNeedsToBeDeopted(path: NodePath<t.NumericLiteral>): boolean {
  const { node } = path

  if (node.value === 0) return false

  // unwrap unary expressions
  let p: NodePath = path
  while (p.parentPath && ((p.parentPath.isUnaryExpression() && isUnaryArithmetic(p.parentPath)) || p.isParenthesizedExpression())) {
    p = p.parentPath
  }

  if (p.parentPath?.isVariableDeclarator()) {
    return true
  } else if (p.parentPath?.isBinaryExpression() && ArithmeticOperators.has(p.parentPath.node.operator)) {
    const binaryExprPath = p.parentPath

    return [binaryExprPath.get('left'), binaryExprPath.get('right')].every((path) => {
      let p: NodePath = path
      // down to the lower unary argument
      while ((p.isUnaryExpression() && isUnaryArithmetic(p)) || p.isParenthesizedExpression()) {
        p = p.isUnaryExpression() ? p.get('argument') : p.get('expression')
      }

      return p.isNumericLiteral() && !isNumNeedsToBeHidden(p)
    })
  }

  return false
}

function getZeroId(path: NodePath, state: PreventPluginState): t.Identifier {
  const programPath = path.scope.getProgramParent().path as NodePath<t.Program>
  state.zeroVarId ??= programPath.scope.generateUidIdentifier('z')
  return state.zeroVarId
}

export function injectZeroId(zeroId: t.Identifier, path: NodePath): void {
  const programPath = path.scope.getProgramParent().path as NodePath<t.Program>

  // let _z = 0; _z++; _z--;
  programPath.unshiftContainer('body', [
    t.variableDeclaration('let', [t.variableDeclarator(zeroId, t.numericLiteral(0))]),
    t.expressionStatement(t.updateExpression('++', zeroId)),
    t.expressionStatement(t.updateExpression('--', zeroId)),
  ])
}

function injectHiddenNumIdSafety(num: string, path: NodePath, state: PreventPluginState): t.Identifier {
  let hiddenNumId = state.hiddenNumVarIds.get(num)
  if (!hiddenNumId) {
    const programPath = path.scope.getProgramParent().path as NodePath<t.Program>

    hiddenNumId = programPath.scope.generateUidIdentifier('nD')
    state.hiddenNumVarIds.set(num, hiddenNumId)

    // const _dN = +(_z || '0.0');
    const inserted = programPath.unshiftContainer('body', [
      t.variableDeclaration('const', [
        t.variableDeclarator(
          hiddenNumId,
          t.unaryExpression('+', t.parenthesizedExpression(t.logicalExpression('||', getZeroId(path, state), t.stringLiteral(num)))),
        ),
      ]),
    ])

    inserted.forEach((p) => p.skip())
  }

  return hiddenNumId
}
