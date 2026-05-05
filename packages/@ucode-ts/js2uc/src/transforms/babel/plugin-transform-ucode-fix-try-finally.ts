import type { NodePath } from '@babel/traverse'
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'

interface ProcessedNode {
  _ucode_done?: boolean
}

type MetadataNode = t.Node & ProcessedNode

export const pluginTransformUcodeFixTryFinally = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-try-finally',
    visitor: {
      TryStatement(path: NodePath<t.TryStatement>) {
        const { node, scope } = path
        const metadata = node as MetadataNode

        // Если блока finally нет или этот узел уже обработан — выходим
        if (!node.finalizer || node.finalizer.body.length === 0 || metadata._ucode_done) {
          return
        }

        // mark as already handled
        metadata._ucode_done = true

        const finallyNodes = node.finalizer.body

        // Функция для глубокого копирования узлов с простановкой флага защиты
        const getFinallyCopy = (): t.Statement[] =>
          finallyNodes.map((n) => {
            const clone = t.cloneNode(n) as MetadataNode
            // Рекурсивно помечаем всё дерево клона
            t.traverse(
              clone,
              (child) => {
                ;(child as MetadataNode)._ucode_done = true
              },
              scope,
            )
            clone._ucode_done = true
            return clone as t.Statement
          })

        // 1. Анализ сложности блока finally (наличие управляющих конструкций)
        let isComplex = false
        const finalizerPath = path.get('finalizer')
        const ReturnBreakContinueStatement = (childPath: NodePath<t.ReturnStatement | t.BreakStatement | t.ContinueStatement>) => {
          if (childPath.scope.getFunctionParent() === finalizerPath.scope.getFunctionParent()) {
            isComplex = true
            childPath.stop()
          }
        }
        finalizerPath.traverse({
          ReturnStatement: ReturnBreakContinueStatement,
          BreakStatement: ReturnBreakContinueStatement,
          ContinueStatement: ReturnBreakContinueStatement,
          Function: (p) => p.skip(),
        })

        // Универсальная функция трансформации содержимого try и catch
        const transformContext = (blockPath: NodePath<t.BlockStatement>, mode: 'inline' | 'helper', helperId?: t.Identifier) => {
          const ReturnBreakContinueStatement = (childPath: NodePath<t.ReturnStatement | t.BreakStatement | t.ContinueStatement>) => {
            const childMetadata = childPath.node as MetadataNode
            if (childMetadata._ucode_done) return

            if (childPath.isReturnStatement()) {
              if (childPath.scope.getFunctionParent() !== scope.getFunctionParent()) return
              const arg = childPath.node.argument || t.nullLiteral()

              if (mode === 'inline') {
                const nodes = [...getFinallyCopy(), t.returnStatement(arg)]
                nodes.forEach((n) => {
                  ;(n as MetadataNode)._ucode_done = true
                })
                childPath.replaceWithMultiple(nodes)
              } else {
                childPath.node.argument = t.sequenceExpression([t.callExpression(helperId!, []), arg])
                childMetadata._ucode_done = true
              }
            } else {
              // Break / Continue (без учета меток)
              const target = childPath.findParent((p) => p.isLoop() || p.isSwitchStatement())
              const isInternal = target && target.findParent((p) => p === path)

              if (!isInternal) {
                if (mode === 'inline') {
                  const nodes = getFinallyCopy()
                  nodes.forEach((n) => {
                    ;(n as MetadataNode)._ucode_done = true
                  })
                  childPath.insertBefore(nodes)
                } else {
                  childPath.insertBefore(t.expressionStatement(t.callExpression(helperId!, [])))
                }
                childMetadata._ucode_done = true
              }
            }
            childPath.skip()
          }

          blockPath.traverse({
            ReturnStatement: ReturnBreakContinueStatement,
            BreakStatement: ReturnBreakContinueStatement,
            ContinueStatement: ReturnBreakContinueStatement,
            TryStatement: (p) => p.skip(),
            Function: (p) => p.skip(),
          })
        }

        if (isComplex) {
          /** INLINE **/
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
          const endNodes = getFinallyCopy()
          endNodes.forEach((n) => {
            ;(n as MetadataNode)._ucode_done = true
          })
          path.insertAfter(endNodes)
        } else {
          /** HELPER **/
          const finallyFnId = scope.generateUidIdentifier('finally')
          path.insertBefore(
            t.variableDeclaration('let', [
              t.variableDeclarator(finallyFnId, t.functionExpression(null, [], t.blockStatement(finallyNodes))),
            ]),
          )

          transformContext(path.get('block'), 'helper', finallyFnId)
          if (node.handler) {
            transformContext(path.get('handler.body'), 'helper', finallyFnId)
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
          const endCall = t.expressionStatement(t.callExpression(finallyFnId, []))
          ;(endCall as MetadataNode)._ucode_done = true
          path.insertAfter(endCall)
        }

        node.finalizer = null
        path.skip()
      },
    },
  }
})
