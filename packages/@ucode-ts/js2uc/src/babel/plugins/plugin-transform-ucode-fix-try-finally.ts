/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin, ucodePluginVisitors } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixTryFinally = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-try-finally',
    visitor: {
      TryStatement(path: NodePath<t.TryStatement>) {
        const { node, scope } = path

        if (!node.finalizer || node.finalizer.body.length === 0) {
          return
        }

        const finallyNodes = node.finalizer.body

        const getFinallyCopy = (): t.Statement[] => finallyNodes.map((n) => t.cloneNode(n, true))

        let isComplex = false
        const finalizerPath = path.get('finalizer') as NodePath<t.BlockStatement>

        const checkComplexStatement = (childPath: NodePath<t.ReturnStatement | t.BreakStatement | t.ContinueStatement>) => {
          if (childPath.scope.getFunctionParent() === finalizerPath.scope.getFunctionParent()) {
            isComplex = true
            childPath.stop()
          }
        }

        finalizerPath.traverse(
          ucodePluginVisitors({
            ReturnStatement: checkComplexStatement,
            BreakStatement: checkComplexStatement,
            ContinueStatement: checkComplexStatement,
            Function(p) {
              p.skip()
            },
          }),
        )

        const transformContext = (blockPath: NodePath<t.BlockStatement>, mode: 'inline' | 'helper', helperId?: t.Identifier) => {
          function BreakContinueHandler(childPath: NodePath<t.BreakStatement | t.ContinueStatement>) {
            const target = childPath.findParent((p) => p.isLoop() || p.isSwitchStatement())
            const isInternal = target && target.findParent((p) => p === path)

            if (!isInternal) {
              if (mode === 'inline') {
                childPath.replaceWithMultiple([...getFinallyCopy(), childPath.node])
              } else {
                childPath.insertBefore(t.expressionStatement(t.callExpression(helperId!, [])))
              }
              childPath.skip()
            }
          }

          blockPath.traverse(
            ucodePluginVisitors({
              ReturnStatement(childPath) {
                if (childPath.scope.getFunctionParent() !== scope.getFunctionParent()) return
                const arg = childPath.node.argument || t.nullLiteral()

                if (mode === 'inline') {
                  childPath.replaceWithMultiple([...getFinallyCopy(), t.returnStatement(arg)])
                } else {
                  childPath.node.argument = t.sequenceExpression([t.callExpression(helperId!, []), arg])
                }
                childPath.skip()
              },

              BreakStatement: BreakContinueHandler,
              ContinueStatement: BreakContinueHandler,

              TryStatement(p) {
                p.skip()
              },
              Function(p) {
                p.skip()
              },
            }),
          )
        }

        const replacementStatements: t.Statement[] = []

        /** INLINE **/
        if (isComplex) {
          transformContext(path.get('block'), 'inline')
          if (node.handler) {
            transformContext(path.get('handler.body'), 'inline')
          } else {
            const errId = scope.generateUidIdentifier('e')
            node.handler = t.catchClause(
              errId,
              t.blockStatement([...getFinallyCopy(), t.expressionStatement(t.callExpression(t.identifier('die'), [errId]))]),
            )
          }

          const cleanTry = t.tryStatement(node.block, node.handler, null)

          replacementStatements.push(cleanTry)
          replacementStatements.push(...getFinallyCopy())
        } else {
          /** HELPER **/
          const finallyFnId = scope.generateDeclaredUidIdentifier('finally')

          const helperAssignment = t.expressionStatement(
            t.assignmentExpression('=', finallyFnId, t.functionExpression(null, [], t.blockStatement(finallyNodes))),
          )

          transformContext(path.get('block'), 'helper', finallyFnId)

          if (node.handler) {
            const body = path.get('handler.body')
            body && transformContext(body, 'helper', finallyFnId)
          } else {
            const errId = scope.generateUidIdentifier('e')
            node.handler = t.catchClause(
              errId,
              t.blockStatement([
                t.expressionStatement(
                  t.sequenceExpression([t.callExpression(finallyFnId, []), t.callExpression(t.identifier('die'), [errId])]),
                ),
              ]),
            )
          }

          const cleanTry = t.tryStatement(node.block, node.handler, null)
          const endCall = t.expressionStatement(t.callExpression(finallyFnId, []))

          replacementStatements.push(helperAssignment)
          replacementStatements.push(cleanTry)
          replacementStatements.push(endCall)
        }

        path.replaceWithMultiple(replacementStatements)
      },
    },
  })
})
