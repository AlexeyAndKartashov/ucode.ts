/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { guardNever, isNonNullable } from '@aak-core/_'
import { type NodePath, types as t, traverse } from '@babel/core'
import { type GeneratorOptions, generate } from '@babel/generator'
import { declare } from '@babel/helper-plugin-utils'
import assert from 'node:assert'
import { getBabelUcOptions, isUcodeNode, ucodePlugin, ucodePluginVisitors } from '../babel.ts'

type Scope = NodePath['scope']
type Binding = NonNullable<ReturnType<Scope['getBinding']>>

export interface PluginTransformUcodeOptimizationInliningOnelinerFunctionsOptions {
  /** @default 150 */
  maxLength?: number | null
}

const INLINING_MAX_LENGTH = 150

export const pluginTransformUcodeOptimizationInliningOnelinerFunctions = (
  opts?: PluginTransformUcodeOptimizationInliningOnelinerFunctionsOptions,
) =>
  declare((api) => {
    api.assertVersion(7)

    const maxLength = opts?.maxLength ?? INLINING_MAX_LENGTH

    return ucodePlugin({
      name: 'transform-ucode-optimization-inlining-oneliner-functions',
      visitor: {
        Program: {
          exit(programPath) {
            let wasChanged

            do {
              wasChanged = false
              programPath.scope.crawl()

              programPath.traverse(
                ucodePluginVisitors({
                  /// Inlining
                  'CallExpression|OptionalCallExpression': {
                    exit(p) {
                      const path = p as NodePath<t.CallExpression | t.OptionalCallExpression>

                      let callee = path.get('callee')
                      callee = callee.isParenthesizedExpression() ? callee.get('expression') : callee

                      if (callee.isArrowFunctionExpression() || callee.isFunctionExpression()) {
                        const isBoundedIife =
                          callee.node.params.length &&
                          callee.node.params.every((param, idx) => {
                            const arg = path.node.arguments[idx]
                            return param.type === 'Identifier' && arg?.type === 'Identifier' && param.name === arg.name
                          })

                        // skip bounded iife, such as `((idx, len) => () => print(idx, ' ', len))(idx, len)`
                        if (isBoundedIife) return
                      }

                      const inliningFn = getInliningFunction(callee, maxLength)
                      if (!inliningFn) return

                      for (const [name, binding] of Object.entries(inliningFn.bindings)) {
                        let scope = path.scope
                        let shadowBinding: Binding | undefined

                        while ((shadowBinding = scope?.getBinding(name))) {
                          if (shadowBinding && binding !== shadowBinding) {
                            shadowBinding.scope.rename(name)
                            scope = scope.parent
                          } else {
                            break
                          }
                        }
                      }

                      const args = path.node.arguments
                      let idx = -1
                      for (const param of inliningFn.params) {
                        idx++
                        if (!isUcodeNode(param)) return

                        const arg = args[idx] ?? t.nullLiteral()
                        if (!isUcodeNode(arg)) return

                        switch (param.node.type) {
                          case 'Identifier': {
                            const paramBinding = param.scope.getBinding(param.node.name)
                            if (!paramBinding || !paramBinding.constant) return

                            if (!isArgSafeToInline(arg, paramBinding.references)) return

                            paramBinding.referencePaths.forEach((p) => p.replaceWith(t.cloneNode(arg, true, true)))

                            break
                          }

                          case 'ObjectPattern':
                          case 'ArrayPattern':
                          case 'RestElement':
                            return

                          default:
                            return guardNever(param.node)
                        }
                      }

                      let newNode: t.Node

                      const restArgs = args.slice(idx + 1).filter((node) => t.isExpression(node) /*  && isArgSafeToInline(node, 0) */)
                      if (restArgs.length) {
                        // prettier-ignore
                        newNode = inliningFn.body.isSequenceExpression()
                          ? t.sequenceExpression([...inliningFn.body.node.expressions.slice(0, -1), ...restArgs, ...inliningFn.body.node.expressions.slice(-1)])
                          : t.sequenceExpression([inliningFn.body.node, ...restArgs])
                      } else {
                        newNode = inliningFn.body.node
                      }

                      newNode = wrapToParenthesizedIfNeeded(newNode, path.parentPath.node)

                      function nullsFilter<T extends t.Node>(node: T): T {
                        if (t.isParenthesizedExpression(node)) {
                          node.expression = nullsFilter(node.expression)
                        } else if (t.isSequenceExpression(node)) {
                          node.expressions = node.expressions.filter((expr, idx, exprs) => {
                            if (t.isNullLiteral(expr)) {
                              const isLastNull = idx + 1 === exprs.length
                              // prettier-ignore
                              return isLastNull
                              ? path.parentPath.type !== 'ExpressionStatement'
                              : false
                            }

                            return true
                            // return !path.scope.isPure(expr)
                          })

                          if (!node.expressions.length) {
                            node.expressions.push(t.nullLiteral())
                          }
                        }

                        return node
                      }

                      path.replaceWith(nullsFilter(newNode))
                      wasChanged = true
                    },
                  },

                  /// Remove unused

                  ConditionalExpression: {
                    exit(path) {
                      const test = path.get('test')
                      const consequent = path.node.consequent
                      const alternate = path.node.alternate

                      const replaceWith = (() => {
                        if (!test.isLiteral()) return null

                        switch (true) {
                          case test.isBooleanLiteral():
                          case test.isStringLiteral():
                          case test.isNumericLiteral():
                            return test.node.value ? consequent : alternate
                          case test.isNullLiteral():
                            return alternate
                          case test.isTemplateLiteral():
                            return !test.node.expressions.length && test.node.quasis.length === 1 && !test.node.quasis[0]?.value.raw ?
                                alternate
                              : null
                        }

                        return null
                      })()

                      if (replaceWith) {
                        path.replaceWith(replaceWith)
                        wasChanged = true
                      }
                    },
                  },

                  // VariableDeclarator: {
                  //   exit(path) {
                  //     if (path.node.id.type !== 'Identifier') return

                  //     const { name } = path.node.id
                  //     const binding = path.scope.getBinding(name)

                  //     if (binding && !binding.references && path.get('init').isPure()) {
                  //       path.remove()
                  //       ;(path.scope.parent ?? path.scope).crawl()
                  //       wasRemoved = true
                  //     }
                  //   },
                  // },

                  FunctionDeclaration: {
                    /// inline carried function to it referenced identifier
                    enter(path) {
                      const name = path.node.id?.name
                      if (!name) return

                      if (path.findParent((p) => p.isExportNamedDeclaration())) return

                      const binding = path.scope.getBinding(name)
                      if (!binding?.constant || binding.references > 1) return

                      const refPath = binding.referencePaths[0]
                      if (
                        !refPath ||
                        !isUcodeNode(refPath) ||
                        refPath.findParent(
                          (p) =>
                            (p.isCallExpression() || p.isOptionalCallExpression()) &&
                            p.node.callee.type === 'Identifier' &&
                            p.node.callee.name === name,
                        )
                      )
                        return

                      const declScopePath = path.findParent((p) => p.isFunction() || p.isProgram())
                      const refScopePath = refPath.findParent((p) => p.isFunction() || p.isProgram())
                      if (declScopePath !== refScopePath) return

                      const fnExpr = t.functionExpression(
                        // fnDecl.node.id ? t.cloneNode(fnDecl.node.id, true, true) : null,
                        null,
                        (path.node.params ?? []).map((param) => t.cloneNode(param, true, true)),
                        t.cloneNode(path.node.body, true, true),
                      )

                      refPath.replaceWith(fnExpr)
                      path.remove()
                      wasChanged = true
                    },
                    exit(path) {
                      if (path.findParent((p) => p.isExportNamedDeclaration())) return

                      const { name } = path.node.id ?? {}
                      const binding = name ? path.scope.parent?.getBinding(name) : null

                      if (binding && !binding.references) {
                        path.remove()
                        wasChanged = true
                      }
                    },
                  },

                  'FunctionExpression|ArrowFunctionExpression': {
                    exit(p) {
                      const path = p as NodePath<t.FunctionExpression | t.ArrowFunctionExpression>

                      if (path.findParent((p) => p.isExportNamedDeclaration())) return

                      const decl = path.findParent((p) => p.isVariableDeclarator())
                      if (!decl?.isVariableDeclarator() || !t.isIdentifier(decl.node.id)) return

                      const { name } = decl.node.id ?? {}
                      const binding = name ? path.scope.parent.bindings[name] : null

                      if (binding && !binding.references) {
                        decl.remove()
                        wasChanged = true
                      }
                    },
                  },

                  ExpressionStatement: {
                    exit(path) {
                      if (path.get('expression').isPure()) {
                        path.remove()
                        wasChanged = true
                      }
                    },
                  },
                }),
              )
            } while (wasChanged)

            if (wasChanged) {
              programPath.scope.crawl()
            }

            do {
              wasChanged = false

              programPath.traverse(
                ucodePluginVisitors({
                  VariableDeclarator(path) {
                    if (path.node.id.type !== 'Identifier') return

                    const { name } = path.node.id
                    const binding = path.scope.getBinding(name)

                    if (binding && !binding.references && path.get('init').isPure()) {
                      path.remove()
                      wasChanged = true
                    }
                  },

                  SpreadElement(path) {
                    const spreadArg = path.node.argument
                    const parent = path.parentPath

                    if (spreadArg.type === 'ObjectExpression' && parent.isObjectExpression()) {
                      path.replaceWithMultiple(spreadArg.properties.map((objProp) => t.cloneNode(objProp, true)))
                    } else if (spreadArg.type === 'ArrayExpression' && parent.isArrayExpression()) {
                      path.replaceWithMultiple(spreadArg.elements.map((el) => (el ? t.cloneNode(el, true) : t.nullLiteral())))
                    }
                  },
                }),
              )
            } while (wasChanged)
          },
        },
      },
    })
  })

function getInliningFunction(path: NodePath<t.Node | null | undefined>, maxLength: number) {
  switch (true) {
    case path.isIdentifier(): {
      const binding = path.scope.getBinding(path.node.name)
      if (!binding?.constant) return null

      switch (true) {
        case binding.path.isVariableDeclarator(): {
          const init = binding.path.get('init')
          if (!init?.node) return null

          return getInliningFunction(init, maxLength)
        }

        case binding.path.isFunctionDeclaration(): {
          return getInliningFunction(binding.path, maxLength)
        }

        default:
          return null
      }
    }

    case path.isFunctionDeclaration():
    case path.isArrowFunctionExpression():
    case path.isFunctionExpression(): {
      const { declaratorId, selfId } = getFunctionIds(path) ?? {}

      const inlinePath = getInliningFunctionCloneNodePath(path.node)
      const inlineParams = inlinePath.get('params')

      const inlineBody = (() => {
        const body = inlinePath.get('body')

        if (body.isBlockStatement()) {
          const blockBody = body.get('body')

          if (!blockBody.length) {
            return inlinePath.replaceWith(t.nullLiteral())[0]
          }

          const firstStmt = blockBody[0]
          if (firstStmt?.isReturnStatement()) {
            return firstStmt.replaceWith(firstStmt.node.argument ?? t.nullLiteral())[0]
          } else if (blockBody.length === 1 && firstStmt?.isExpressionStatement()) {
            return firstStmt.replaceWith(t.sequenceExpression([firstStmt.node.expression, t.nullLiteral()]))[0]
          }
        } else if (body.isExpression()) {
          return body
        }

        return null
      })()

      if (!inlineBody) return null

      inlinePath.scope.crawl()

      const functionIds = [declaratorId, selfId].filter(isNonNullable).map((id) => id.node.name)
      let isRecursive = false
      let hasMultilineNestedFn = false

      traverse(inlinePath.node, {
        noScope: true,
        'FunctionExpression|ArrowFunctionExpression'(p) {
          if (hasMultilineNestedFn || isRecursive) return

          const path = p as NodePath<t.FunctionExpression | t.ArrowFunctionExpression>
          const fnBody = path.node.body

          let isOneLinerFn: boolean
          if (fnBody.type === 'BlockStatement') {
            const blockBody = fnBody.body
            isOneLinerFn =
              !blockBody.length ||
              blockBody[0]?.type === 'ReturnStatement' ||
              (blockBody.length === 1 && blockBody[0]?.type === 'ExpressionStatement')
          } else {
            isOneLinerFn = t.isExpression(fnBody)
          }

          if (!isOneLinerFn) {
            hasMultilineNestedFn = true
            path.stop()
          }
        },

        'CallExpression|OptionalCallExpression'(p) {
          if (!functionIds.length || isRecursive || hasMultilineNestedFn) return

          const path = p as NodePath<t.CallExpression | t.OptionalCallExpression>

          if (path.node.callee.type === 'Identifier' && functionIds.includes(path.node.callee.name)) {
            isRecursive = true
            path.stop()
          }
        },
      })

      if (isRecursive || hasMultilineNestedFn) {
        return null
      }

      const unwrappedBodyNode = (function unwrap(node) {
        if (t.isParenthesizedExpression(node)) {
          return unwrap(node.expression)
        }

        if (t.isSequenceExpression(node)) {
          node.expressions = node.expressions.flatMap((expr) => {
            const unwrapped = unwrap(expr)
            return t.isSequenceExpression(unwrapped) ? unwrapped.expressions : unwrapped
          })
          return node
        }

        return node
      })(inlineBody.node)

      inlineBody.replaceWith(unwrappedBodyNode)
      inlinePath.scope.crawl()

      const code = generate(inlineBody.node, getBabelUcOptions() as GeneratorOptions)
      if (maxLength && code.code.length > maxLength) {
        return null
      }

      const bindings: Record<string, Binding | null> = {}

      inlinePath.traverse({
        Identifier(idPath) {
          if (idPath.isReferencedIdentifier() && !(idPath.node.name in bindings)) {
            bindings[idPath.node.name] = path.scope.getBinding(idPath.node.name) ?? null
          }
        },
      })

      return {
        id: declaratorId ?? selfId,
        path: inlinePath,
        params: inlineParams,
        body: inlineBody,
        bindings,
      }
    }
  }

  return null
}

type TFunctionId = {
  selfId: NodePath<t.Identifier> | null
  declaratorId: NodePath<t.Identifier> | null
}

function getFunctionIds(path: NodePath<t.ArrowFunctionExpression | t.FunctionDeclaration | t.FunctionExpression>): TFunctionId | null {
  if (path.isArrowFunctionExpression() || path.isFunctionExpression()) {
    const selfId = path.isFunctionExpression() ? path.get('id') : null

    return {
      selfId: selfId?.isIdentifier() ? selfId : null,
      declaratorId: (() => {
        const decl = path.findParent((p) => p.isVariableDeclarator())
        if (!decl?.isVariableDeclarator()) return null

        const declaratorId = decl.get('id')
        if (!declaratorId.isIdentifier()) return null

        const binding = decl.scope.getBinding(declaratorId.node.name)
        if (!binding?.constant) return null

        return declaratorId
      })(),
    }
  } else if (path.isFunctionDeclaration()) {
    const selfId = path.get('id')

    return {
      selfId: selfId.isIdentifier() ? selfId : null,
      declaratorId: null,
    }
  }

  return null
}

function getInliningFunctionCloneNodePath<T extends t.FunctionDeclaration | t.FunctionExpression | t.ArrowFunctionExpression>(
  node: T,
): NodePath<T> {
  const cloned = t.cloneNode(node, true, true)

  if (cloned.body && 'body' in cloned.body) {
    traverse.removeProperties(cloned)
  }

  let resultPath: NodePath<t.Node> | null = null

  traverse(t.file(t.program([t.isFunctionDeclaration(cloned) ? cloned : t.expressionStatement(cloned)])), {
    // noScope: true,
    // Program(path) {
    //   path.scope.crawl()
    // },
    'FunctionDeclaration|FunctionExpression|ArrowFunctionExpression'(path) {
      resultPath = path
      path.stop()
    },
  })

  assert(resultPath && 'node' in resultPath)

  return resultPath
}

const logicalBinaryOperators: ReadonlyArray<t.BinaryExpression['operator']> = ['!=', '!==', '<', '<=', '==', '===', '>', '>=', 'in']

function isArgSafeToInline(arg: t.Node, references: number): boolean {
  if (!isUcodeNode(arg)) return false

  switch (arg.type) {
    case 'Identifier':
      // prettier-ignore
      return arg.name === 'NaN'
        ? references <= 1
        : true
    case 'NullLiteral':
    case 'StringLiteral':
    case 'BooleanLiteral':
    case 'NumericLiteral':
    case 'TemplateLiteral':
    case 'ThisExpression':
      return true

    case 'UnaryExpression':
      // prettier-ignore
      return (['!', '+', '-', '~'] as (typeof arg.operator)[]).includes(arg.operator)
        ? isArgSafeToInline(arg.argument, references)
        : false

    case 'ParenthesizedExpression':
      return isArgSafeToInline(arg.expression, references)

    case 'MemberExpression':
    case 'OptionalMemberExpression':
      return /* !arg.computed && */ references <= 1 && [arg.object, arg.property].every((node) => isArgSafeToInline(node, references))

    case 'BinaryExpression':
      return (
        [arg.left, arg.right].every((node) => isArgSafeToInline(node, references)) &&
        (logicalBinaryOperators.includes(arg.operator) || references <= 1)
      )
    case 'LogicalExpression':
      return [arg.left, arg.right].every((node) => isArgSafeToInline(node, references))

    case 'ConditionalExpression':
      return [arg.test, arg.consequent, arg.alternate].every((node) => isArgSafeToInline(node, references))

    case 'RegExpLiteral':
    case 'ArrayExpression':
    case 'ObjectExpression':
    case 'FunctionExpression':
    case 'CallExpression':
    case 'OptionalCallExpression':
    case 'UpdateExpression':
      return references <= 1

    case 'SequenceExpression':
      return arg.expressions.every((expr) => isArgSafeToInline(expr, references))
  }

  return false
}

function wrapToParenthesizedIfNeeded(node: t.Node, parentNode: t.Node): t.Node {
  if (isUcodeNode(node)) {
    switch (node.type) {
      case 'Identifier':
      case 'NullLiteral':
      case 'RegExpLiteral':
      case 'StringLiteral':
      case 'BooleanLiteral':
      case 'NumericLiteral':
      case 'TemplateLiteral':
      case 'ThisExpression':
      case 'UnaryExpression':
      case 'MemberExpression':
      case 'OptionalMemberExpression':
      case 'CallExpression':
      case 'OptionalCallExpression':
      case 'ArrayExpression':
      case 'ObjectExpression':
        // case 'SequenceExpression':
        return node

      case 'BinaryExpression':
        if ([node.left, node.right].every((n) => n.type !== 'BinaryExpression')) {
          return node
        }
        break

      case 'ParenthesizedExpression':
        return wrapToParenthesizedIfNeeded(node.expression, parentNode)
    }
  }

  if (t.isExpression(node)) {
    switch (parentNode.type) {
      case 'IfStatement':
      case 'ExpressionStatement':
      case 'SwitchCase':
      case 'SequenceExpression':
      case 'AssignmentExpression':
      case 'VariableDeclarator':
      case 'ConditionalExpression':
      case 'ArrayExpression':
        return node

      case 'CallExpression':
      case 'OptionalCallExpression':
        if (node.type !== 'SequenceExpression') {
          return node
        }
        break
    }

    return t.parenthesizedExpression(node)
  }

  return node
}
