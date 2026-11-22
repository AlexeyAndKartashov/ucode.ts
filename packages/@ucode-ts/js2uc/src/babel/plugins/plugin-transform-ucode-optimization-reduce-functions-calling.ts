/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { guardNever, isNonNullable } from '@aak-core/_'
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { isUcodeNode, ucodePlugin, ucodePluginVisitors } from '../babel.ts'

const KNOWN_PURE_GLOBALS = new Set([
  'b64dec',
  'b64enc',
  'chr',
  'hex',
  'gmtime',
  'hex',
  'hexdec',
  'hexenc',
  'int',
  'iptoarr',
  // 'json',
  'lc',
  // 'length',
  // 'loadfile',
  'loadstring',
  'localtime',
  'ltrim',
  'ord',
  'regexp',
  // 'render',
  'require',
  'reverse',
  'rtrim',
  'sprintf',
  'trim',
  'type',
  'uc',
  'uchr',
])

export const pluginTransformUcodeOptimizationReduceFunctionsCalling: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-optimization-reduce-functions-calling',
    visitor: {
      ArrowFunctionExpression: {
        exit(path) {
          const body = path.get('body')
          if (!body.isBlockStatement() && body.isExpression()) {
            body.replaceWith(t.blockStatement([t.returnStatement(t.cloneNode(body.node, true, true))]))
          }
        },
      },
      IfStatement: {
        exit(path) {
          ;[path.get('consequent'), path.get('alternate')].forEach((p) => {
            p.isExpressionStatement() &&
              p.replaceWith(t.blockStatement([t.expressionStatement(t.cloneNode(p.node.expression, true, true))]))
          })
        },
      },
      ForStatement: {
        exit: (path) => path.ensureBlock(),
      },
      WhileStatement: {
        exit: (path) => path.ensureBlock(),
      },
      DoWhileStatement: {
        exit: (path) => path.ensureBlock(),
      },

      Program: {
        exit(programPath) {
          programPath.scope.crawl()

          type StoreScopeData = {
            [fnName: string]: StoreFnData
          }

          type StoreFnData = {
            [varName: string]: StoreVarData
          }

          // prettier-ignore
          type StoreVarData =
            & { callsPaths: CallsPaths }
            & ({
                kind: Binding['kind']
                node?: null
              } | {
                kind: 'literal'
                node: t.StringLiteral | t.NumericLiteral | t.BooleanLiteral
              })

          type CallsPaths = Array<NodePath<t.CallExpression | t.OptionalCallExpression>>

          type Scope = NodePath['scope']
          type Binding = NonNullable<ReturnType<Scope['getBinding']>>

          const map = new Map<Scope, StoreScopeData>()

          function get(scope: Scope): StoreScopeData | null
          function get(scope: Scope, fnName: string): StoreFnData | null
          function get(scope: Scope, fnName: string, varName: string): StoreVarData | null
          function get(scope: Scope, fnName?: string, varName?: string): StoreScopeData | StoreFnData | StoreVarData | null {
            if (fnName && varName) {
              return map.get(scope)?.[fnName]?.[varName] ?? null
            } else if (fnName) {
              return map.get(scope)?.[fnName] ?? null
            }

            return map.get(scope) ?? null
          }

          function set(scope: Scope, fnName: string, varName: string, varData: StoreVarData): void {
            const scopeData = map.get(scope) ?? {}
            const fnData = scopeData[fnName] ?? {}

            fnData[varName] = varData

            scopeData[fnName] = fnData
            map.set(scope, scopeData)
          }

          const store = {
            get,
            set,
            get data() {
              return map
            },
            *[Symbol.iterator]() {
              for (const entry of this.data) yield entry
            },
          }

          programPath.traverse(
            ucodePluginVisitors({
              'CallExpression|OptionalCallExpression'(p) {
                const path = p as NodePath<t.CallExpression | t.OptionalCallExpression>

                const callee = path.get('callee')

                if (!isUcodeNode(callee)) return

                let fnName: string | null = null

                switch (callee.type) {
                  case 'Identifier': {
                    const calleeBinding = path.scope.getBinding(callee.node.name)
                    // only global (undefined) functions from defined list
                    if (calleeBinding || !KNOWN_PURE_GLOBALS.has(callee.node.name)) return

                    fnName = callee.node.name
                    break
                  }
                }

                if (!fnName) return

                const args = path.get('arguments')
                const arg = args[0]
                if (args.length !== 1 || !arg) return

                switch (true) {
                  case arg.isIdentifier(): {
                    const argBinding = path.scope.getBinding(arg.node.name)
                    if (!argBinding?.constant) return

                    const varData = store.get(argBinding.scope, fnName, arg.node.name)
                    if (varData) return

                    // prettier-ignore
                    const bindingStmt = argBinding.kind !== 'param'
                      ? argBinding.path.find((p) => p.isStatement())
                      : null

                    const callsWithCurrentArgPaths = argBinding.referencePaths
                      .map((refPath) => {
                        const { parentPath } = refPath
                        if (
                          !parentPath ||
                          (!parentPath.isCallExpression() && !parentPath.isOptionalCallExpression()) ||
                          (bindingStmt && refPath.findParent((p) => p === bindingStmt))
                        ) {
                          return null
                        }

                        const callee = parentPath.node.callee
                        if (!t.isIdentifier(callee) || callee.name !== fnName || parentPath.node.arguments.length !== 1) {
                          return null
                        }

                        return parentPath
                      })
                      .filter(isNonNullable)

                    store.set(argBinding.scope, fnName, arg.node.name, {
                      callsPaths: callsWithCurrentArgPaths,
                      kind: argBinding.kind,
                    })

                    break
                  }

                  case arg.isStringLiteral():
                  case arg.isNumericLiteral():
                  case arg.isBooleanLiteral(): {
                    const scope = programPath.scope
                    const key = arg.node.type === 'StringLiteral' ? `"${arg.node.value}"` : `${arg.node.value}`
                    const existingData = store.get(scope, fnName, key)

                    if (existingData) {
                      existingData.callsPaths.push(path)
                    } else {
                      store.set(scope, fnName, key, {
                        kind: 'literal',
                        node: arg.node,
                        callsPaths: [path],
                      })
                    }
                  }
                }
              },
            }),
          )

          for (const [scope, items] of store) {
            for (const [fnName, fnData] of Object.entries(items)) {
              for (const [varName, { kind, node, callsPaths }] of Object.entries(fnData)) {
                if (callsPaths.length < 2) continue

                switch (kind) {
                  case 'module':
                  case 'const':
                  case 'let':
                  case 'param':
                  case 'literal': {
                    const idName = (() => {
                      if (kind !== 'literal') return `t_${varName}`

                      switch (node.type) {
                        case 'BooleanLiteral':
                          return 't_b'
                        case 'NumericLiteral':
                          return 't_n'
                        case 'StringLiteral':
                          return 't_s'
                        default:
                          return (guardNever(node), 'never')
                      }
                    })()

                    const idValue = node ? t.cloneNode(node, true, true) : t.identifier(varName)

                    const id = scope.generateUidIdentifier(idName)
                    const decl = t.variableDeclaration('const', [
                      t.variableDeclarator(
                        id,
                        // prettier-ignore
                        callsPaths.some((p) => p.isOptionalCallExpression())
                          ? t.optionalCallExpression(t.identifier(fnName), [idValue], true)
                          : t.callExpression(t.identifier(fnName), [idValue]),
                      ),
                    ])

                    let currentPath: NodePath<t.Node> | null = callsPaths[0] ?? null
                    let targetStmt: NodePath<t.Statement> | null = null

                    while (currentPath && !currentPath.isProgram()) {
                      if (currentPath.isStatement()) {
                        const allNextSiblings = currentPath.getPrevSibling().getAllNextSiblings()

                        const isEarliestCommonAncestor =
                          !!allNextSiblings.length &&
                          callsPaths.every((callPath) => {
                            return callPath.find((callPathParent) => allNextSiblings.some((topPath) => callPathParent === topPath))
                          })

                        if (isEarliestCommonAncestor) {
                          const parentLoop = (function findParentLoop(path: NodePath<t.Node>): NodePath<t.Node> | null {
                            const parentLoop = path.findParent((p) => (p.isFor() || p.isWhile()) && scope.path.isAncestor(p))

                            return parentLoop?.isStatement() ? (findParentLoop(parentLoop) ?? parentLoop) : null
                          })(currentPath)

                          targetStmt = parentLoop?.isStatement() ? parentLoop : currentPath
                          break
                        }
                      }

                      currentPath = currentPath.parentPath
                    }

                    if (targetStmt?.isStatement()) {
                      const [inserted] = targetStmt.insertBefore(decl)
                      targetStmt.scope.registerDeclaration(inserted)
                      callsPaths.forEach((p) => p.replaceWith(id))
                    }

                    break
                  }

                  default:
                    continue
                }
              }
            }
          }

          programPath.traverse(
            ucodePluginVisitors({
              ArrowFunctionExpression(path) {
                const body = path.get('body')
                if (body.isBlockStatement() && body.node.body.length === 1 && t.isReturnStatement(body.node.body[0])) {
                  const argument = body.node.body[0].argument
                  body.replaceWith(argument ? t.cloneNode(argument, true, true) : t.nullLiteral())
                }
              },

              IfStatement(path) {
                ;[path.get('consequent'), path.get('alternate')].forEach((p) => {
                  if (p.isBlockStatement() && p.node.body.length === 1 && t.isStatement(p.node.body[0])) {
                    p.replaceWith(t.cloneNode(p.node.body[0], true, true))
                  }
                })
              },

              'ForStatement|WhileStatement|DoWhileStatement'(p) {
                const path = p as NodePath<t.ForStatement | t.WhileStatement | t.DoWhileStatement>

                const body = path.get('body')
                if (body.isBlockStatement() && body.node.body.length === 1 && t.isStatement(body.node.body[0])) {
                  body.replaceWith(t.cloneNode(body.node.body[0], true, true))
                }
              },
            }),
          )
        },
      },
    },
  })
})
