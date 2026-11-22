/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { guardNever } from '@aak-core/_'
import { NodePath, types as t } from '@babel/core'
import { getGlobalHelperId } from '../utils/globalHelpers.ts'
import { isUcodeNode } from '../utils/isUcodeNode.ts'
import { GLOBAL_ID, HelperResultNumType, KNOWN_GLOBALS_RETURNS_NUM_TYPES } from './consts.ts'
import { getMemberExpressionsPropertyName } from './getMemberExpressionsPropertyName.ts'
import type { ExprResultNumType, PluginState } from './types.ts'

export function isExpressionHasNumberResult(
  path: NodePath<t.Node | null | undefined> | null | undefined,
  state: PluginState,
  seenIds = new Set<string>(),
): ExprResultNumType {
  if (!isUcodeNode(path)) return false

  switch (path.type) {
    case 'NumericLiteral':
      return typeof path.node.extra?.['raw'] === 'string' && path.node.extra['raw'].includes('.') ? 'double' : 'int'

    case 'AssignmentExpression':
      return isExpressionHasNumberResult(path.get('right'), state, seenIds)

    case 'BinaryExpression':
      switch (path.node.operator) {
        case '&':
        case '|':
        case '^':
        case '<<':
        case '>>':
        case '>>>':
          return 'int'

        case '/':
          return true

        case '%':
        case '*':
        case '**':
        case '+':
        case '-': {
          const exprType = [path.get('left'), path.get('right')].reduce(
            (acc, p) => reduceResultType(acc, p, state, seenIds),
            false as ExprResultNumType,
          )
          return toNumType(exprType)
        }

        default:
          return false
      }

    case 'CallExpression': {
      const callee = path.get('callee')
      if (callee.isIdentifier()) {
        for (const [helperKey, type] of Object.entries(HelperResultNumType)) {
          const helperId = getGlobalHelperId(helperKey, state)

          if (helperId && helperId.name === callee.node.name) {
            return type
          }
        }
      }

      return isExpressionHasNumberResult(callee, state, seenIds)
    }

    case 'OptionalCallExpression':
      return isExpressionHasNumberResult(path.get('callee'), state, seenIds)

    case 'ConditionalExpression':
      return [path.get('consequent'), path.get('alternate')].reduce(
        (acc, p) => reduceResultType(acc, p, state, seenIds),
        false as ExprResultNumType,
      )

    case 'Identifier': {
      const { name } = path.node
      switch (name) {
        case 'NaN':
        case 'Infinity':
          return true

        default: {
          if (seenIds.has(name)) return 'unknown'

          const binding = path.scope.getBinding(name)
          if (binding && binding.kind !== 'param' && binding.kind !== 'unknown') {
            const nextSeenIds = new Set(seenIds).add(name)

            // prettier-ignore
            return binding.constant
              ? isExpressionHasNumberResult(binding.path, state, nextSeenIds)
              : (
                  binding.constantViolations.every((cv) => cv.isUpdateExpression()) &&
                  isExpressionHasNumberResult(binding.path, state, nextSeenIds)
                )
          } else if (binding) {
            return 'unknown'
          }

          return getGlobalPropertyType(name, state, seenIds) ?? KNOWN_GLOBALS_RETURNS_NUM_TYPES.get(name) ?? 'unknown'
        }
      }
    }

    case 'LogicalExpression':
      return [path.get('left'), path.get('right')].reduce((acc, p) => reduceResultType(acc, p, state, seenIds), false as ExprResultNumType)

    case 'MemberExpression':
    case 'OptionalMemberExpression': {
      const { object } = path.node
      if (object.type === 'Identifier' && object.name === GLOBAL_ID && !path.scope.hasBinding(object.name)) {
        // `global.something()`
        const propName = getMemberExpressionsPropertyName(path.node)
        if (!propName) return 'unknown'

        return (
          getGlobalPropertyType(propName, state, seenIds) ??
          isExpressionHasNumberResult(path.get('property') as NodePath<t.Node>, state, seenIds)
        )
      }

      return 'unknown'
    }

    case 'ParenthesizedExpression':
      return isExpressionHasNumberResult(path.get('expression'), state, seenIds)

    case 'SequenceExpression': {
      const lastPath = path.get('expressions').at(-1)
      return lastPath ? isExpressionHasNumberResult(lastPath, state, seenIds) : false
    }

    case 'UnaryExpression':
      switch (path.node.operator) {
        case '~':
          return 'int'
        case '+':
        case '-':
          return toNumType(isExpressionHasNumberResult(path.get('argument'), state, seenIds))
      }
      return false

    case 'UpdateExpression':
      return toNumType(isExpressionHasNumberResult(path.get('argument'), state, seenIds))

    case 'VariableDeclarator': {
      const initPath = path.get('init')
      return initPath.node ? isExpressionHasNumberResult(initPath, state, seenIds) : 'unknown'
    }
    case 'BooleanLiteral':
    case 'NullLiteral':
    case 'StringLiteral':
    case 'TemplateLiteral':
    case 'RegExpLiteral':
    case 'ThisExpression':
    case 'ArrayExpression':
    case 'ArrayPattern':
    case 'ArrowFunctionExpression':
    case 'BlockStatement':
    case 'BreakStatement':
    case 'CatchClause':
    case 'ContinueStatement':
    case 'Directive':
    case 'DirectiveLiteral':
    case 'DoWhileStatement':
    case 'EmptyStatement':
    case 'ExportDefaultDeclaration':
    case 'ExportDefaultSpecifier':
    case 'ExportNamedDeclaration':
    case 'ExportSpecifier':
    case 'ExpressionStatement':
    case 'ForInStatement':
    case 'ForStatement':
    case 'FunctionDeclaration':
    case 'FunctionExpression':
    case 'IfStatement':
    case 'Import':
    case 'ImportDeclaration':
    case 'ImportDefaultSpecifier':
    case 'ImportExpression':
    case 'ImportNamespaceSpecifier':
    case 'ImportSpecifier':
    case 'InterpreterDirective':
    case 'ObjectExpression':
    case 'ObjectMethod':
    case 'ObjectPattern':
    case 'ObjectProperty':
    case 'RestElement':
    case 'ReturnStatement':
    case 'SpreadElement':
    case 'SwitchCase':
    case 'SwitchStatement':
    case 'TemplateElement':
    case 'TryStatement':
    case 'VariableDeclaration':
    case 'WhileStatement':
      return false

    default:
      return (guardNever(path), false)
  }
}

function reduceResultType(
  acc: ExprResultNumType,
  path: NodePath<t.Node | null | undefined>,
  state: PluginState,
  seenIds: Set<string>,
): ExprResultNumType {
  if (acc === true) return acc
  return selectType(acc, isExpressionHasNumberResult(path, state, seenIds))
}

function selectType(left: ExprResultNumType, right: ExprResultNumType): ExprResultNumType {
  // prettier-ignore
  return left === true || right === true
    ? true
    : left === 'unknown' || right === 'unknown'
      ? 'unknown'
      : left === 'double' || right === 'double'
        ? 'double'
        : left === 'int' || right === 'int'
          ? 'int'
          : false
}

function toNumType(type: ExprResultNumType): ExprResultNumType {
  return type === 'int' || type === 'double' ? type : true
}

function getGlobalPropertyType(propName: string, state: PluginState, seenIds: Set<string>): ExprResultNumType | null {
  if (state.globalPropertiesTypes.has(propName)) {
    return state.globalPropertiesTypes.get(propName)!
  }

  const assigmentPaths = state.globalPropertiesAssigmentExpressions.get(propName)

  if (assigmentPaths) {
    // immediately set to 'unknown' to protect against recursion
    // ```
    // global.a = global.b
    // global.b = global.a
    // ```
    state.globalPropertiesTypes.set(propName, 'unknown')

    const computedType = assigmentPaths.reduce((acc, p) => reduceResultType(acc, p, state, seenIds), false as ExprResultNumType)

    state.globalPropertiesTypes.set(propName, computedType)

    return computedType
  }

  return null
}
