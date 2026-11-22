/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNonNullable } from '@aak-core/_'
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import {
  type PreventPluginState,
  type RollbackPluginState,
  deoptNum,
  getNumFromDeopted,
  getNumFromHidden,
  hideNum,
  injectZeroId,
  isDeoptedNumNode,
  isHiddenNumNode,
  isNumNeedsToBeDeopted,
  isNumNeedsToBeHidden,
  isPure,
} from './babel-plugin-transform-prevent-rolldown-evaluate-and-inlining-number-literal/index.ts'
import { plugin } from './plugin.ts'

export const babelPluginTransformRolldownPreventEvaluateAndInliningNumberLiteral: {
  prevent: ReturnType<typeof declare>
  rollback: ReturnType<typeof declare>
} = {
  prevent: declare((api) => {
    api.assertVersion(7)

    return plugin<PreventPluginState>({
      name: 'transform-rolldown-prevent-evaluate-and-inlining-number-literal',
      pre() {
        this.hiddenNumVarIds = new Map()
      },
      visitor: {
        Program: {
          exit(path, state) {
            state.zeroVarId && injectZeroId(state.zeroVarId, path)
          },
        },
        NumericLiteral: {
          exit(path, state) {
            if (isNumNeedsToBeHidden(path)) {
              hideNum(path, state)
            } else if (isNumNeedsToBeDeopted(path)) {
              deoptNum(path, state)
            }
          },
        },
      },
    })
  }),

  rollback: declare((api) => {
    api.assertVersion(7)

    return plugin<RollbackPluginState>({
      name: 'transform-prevent-rolldown-evaluate-and-inlining-number-literal-rollback',
      pre() {
        this.hiddenNumVars = new Set()
        this.deoptZeroVars = new Set()
      },
      visitor: {
        Program: {
          enter(path, state) {
            // remove garbage
            for (const stmt of path.get('body')) {
              if (stmt.isExpressionStatement() && isPure(stmt.get('expression'))) {
                stmt.remove()
              }
            }

            // recrawl
            path.scope.crawl()

            const stmts = path.get('body')
            const vars = stmts.filter((stmt) => stmt.isVariableDeclaration())
            const updates = stmts
              .map((stmt) => {
                if (!stmt.isExpressionStatement()) return null
                const expr = stmt.get('expression')
                return expr.isUpdateExpression() ? expr : null
              })
              .filter(isNonNullable)

            // collect deoptZeroVars
            state.deoptZeroVars = new Set()
            ;(() => {
              if (!updates.length) return

              for (const v of vars) {
                for (const decl of v.get('declarations')) {
                  const id = decl.get('id')
                  const init = decl.get('init')

                  if (!id.isIdentifier()) continue

                  if (
                    !init.isNumericLiteral() ||
                    init.node.value !== 0 ||
                    !!(init.node.extra?.['raw'] as string | undefined)?.includes('.')
                  )
                    continue

                  const varUpdates = updates.filter((u) => u.node.argument.type === 'Identifier' && u.node.argument.name === id.node.name)

                  if (!varUpdates.length) continue

                  const binding = path.scope.getBinding(id.node.name)
                  if (!binding || binding.constantViolations.length !== varUpdates.length) continue

                  const isUnchangedVar =
                    varUpdates?.reduce((acc, u) => {
                      return (
                        u.node.operator === '++' ? acc + 1
                        : u.node.operator === '--' ? acc - 1
                        : acc
                      )
                    }, init.node.value) === init.node.value

                  if (!isUnchangedVar) continue

                  state.deoptZeroVars.add({
                    path: decl,
                    id,
                    updates: varUpdates.length,
                  })
                }
              }
            })()

            if (!state.deoptZeroVars.size) return

            // collect hiddenNumVars
            state.hiddenNumVars = new Set()
            for (const v of vars) {
              for (const decl of v.get('declarations')) {
                const id = decl.get('id')
                const init = decl.get('init')

                if (!id.isIdentifier() || !init.isExpression()) continue

                for (const deoptZeroVar of state.deoptZeroVars) {
                  if (isHiddenNumNode(init, deoptZeroVar.id.node.name)) {
                    state.hiddenNumVars.add(id.node.name)
                  }
                }
              }
            }

            // rollback
            path.traverse({
              UnaryExpression: {
                exit(p) {
                  for (const deoptZeroVar of state.deoptZeroVars) {
                    if (!isHiddenNumNode(p, deoptZeroVar.id.node.name)) continue

                    const numLiteral = getNumFromHidden(p, deoptZeroVar.id.node.name)
                    if (numLiteral) {
                      p.replaceWith(numLiteral)
                      p.skip()
                      break
                    }
                  }
                },
              },
              BinaryExpression: {
                exit(p) {
                  for (const deoptZeroVar of state.deoptZeroVars) {
                    if (!isDeoptedNumNode(p, deoptZeroVar.id.node.name)) continue

                    const numLiteral = getNumFromDeopted(p, deoptZeroVar.id.node.name)
                    if (numLiteral) {
                      if (p.parentPath.isParenthesizedExpression()) {
                        p.parentPath.replaceWith(numLiteral)
                        p.parentPath.skip()
                      } else {
                        p.replaceWith(numLiteral)
                        p.skip()
                      }
                      break
                    }
                  }
                },
              },
            })

            path.scope.crawl()

            // remove unsed deoptZeroVars
            for (const deoptZeroVar of state.deoptZeroVars) {
              const id = deoptZeroVar.id
              if (!id.isIdentifier()) continue

              const binding = path.scope.getBinding(id.node.name)
              if (!binding) continue

              if (binding.references === deoptZeroVar.updates) {
                binding.constantViolations.forEach((p) => p.remove())
                deoptZeroVar.path.remove()
                state.deoptZeroVars.delete(deoptZeroVar)
              }
            }

            let wasRemoved
            do {
              wasRemoved = false
              const currentVars = path.get('body').filter((stmt) => stmt.isVariableDeclaration())

              for (const v of currentVars) {
                const declarations = v.get('declarations')
                for (const decl of declarations) {
                  const id = decl.get('id')
                  const init = decl.get('init')
                  if (!id.isIdentifier() || !init.isExpression()) continue

                  const binding = path.scope.getBinding(id.node.name)
                  if (!binding) continue

                  if (!binding.referenced) {
                    for (const deoptZeroVar of state.deoptZeroVars) {
                      if (
                        isPure(init) ||
                        isDeoptedNumNode(init, deoptZeroVar.id.node.name) ||
                        isHiddenNumNode(init, deoptZeroVar.id.node.name)
                      ) {
                        path.scope.removeBinding(id.node.name)
                        decl.remove()
                        wasRemoved = true
                      }
                    }

                    // path.scope.removeBinding(id.node.name)
                    // decl.remove()
                    // wasRemoved = true
                  } else if (state.hiddenNumVars?.has(id.node.name) && !binding.constantViolations.length) {
                    binding.referencePaths.forEach((refPath) => {
                      refPath.replaceWith(t.cloneNode(init.node, true, true))
                    })
                    path.scope.removeBinding(id.node.name)
                    decl.remove()
                    wasRemoved = true
                  }
                }
              }
            } while (wasRemoved)

            path.scope.crawl()
          },
        },
      },
    })
  }),
}
