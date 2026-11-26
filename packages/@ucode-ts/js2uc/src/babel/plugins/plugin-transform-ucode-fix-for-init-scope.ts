/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

interface PluginState {
  wrappedFns: WeakSet<WrapsFn>
}

type WrapsFn = t.FunctionExpression | t.ArrowFunctionExpression | t.ObjectMethod

export const pluginTransformUcodeFixForInitScope: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin<PluginState>({
    name: 'transform-ucode-fix-for-init-scope',
    pre() {
      this.wrappedFns = new WeakSet()
    },
    visitor: {
      Loop(loopPath) {
        const initPath =
          loopPath.isForStatement() ? loopPath.get('init')
          : loopPath.isForXStatement() ? loopPath.get('left')
          : null

        if (!initPath || !initPath.isVariableDeclaration({ kind: 'let' })) {
          return
        }

        const varNames = Object.keys(initPath.getBindingIdentifiers())
        if (varNames.length === 0) return

        const bodyPath = loopPath.get('body')
        const capturedFnPaths = new Set<NodePath<WrapsFn>>()

        for (const varName of varNames) {
          const binding = loopPath.scope.getBinding(varName)
          if (!binding) continue

          const allRefs = [...binding.referencePaths, ...binding.constantViolations]

          for (const refPath of allRefs) {
            if (!refPath.isDescendant(bodyPath)) continue

            let fnParent = refPath.getFunctionParent()
            let topFnInLoop: NodePath<t.FunctionExpression> | NodePath<t.ArrowFunctionExpression> | NodePath<t.ObjectMethod> | null = null

            while (fnParent && fnParent.isDescendant(bodyPath)) {
              if (
                fnParent.isFunctionExpression() ||
                fnParent.isArrowFunctionExpression() ||
                (fnParent.isObjectMethod() && fnParent.node.kind === 'method')
              ) {
                topFnInLoop = fnParent
              }
              fnParent = fnParent.getFunctionParent()
            }

            if (topFnInLoop && !this.wrappedFns.has(topFnInLoop.node)) {
              capturedFnPaths.add(topFnInLoop)
            }
          }
        }

        for (const fnPath of capturedFnPaths) {
          const fnNode = fnPath.node
          this.wrappedFns.add(fnNode)

          const namesToPass = varNames.filter((name) => !fnPath.scope.hasOwnBinding(name))

          if (namesToPass.length === 0) continue

          const params = namesToPass.map((name) => t.identifier(name))
          const args = namesToPass.map((name) => t.identifier(name))

          if (fnNode.type === 'ObjectMethod') {
            // Конвертируем ObjectMethod в FunctionExpression и оборачиваем в IIFE
            const funcExpr = t.functionExpression(null, fnNode.params, fnNode.body, fnNode.generator, fnNode.async)
            this.wrappedFns.add(funcExpr)

            const iife = t.callExpression(t.arrowFunctionExpression(params, funcExpr), args)

            fnPath.replaceWith(t.objectProperty(fnNode.key, iife, fnNode.computed))
          } else {
            const iife = t.callExpression(t.arrowFunctionExpression(params, fnNode), args)

            fnPath.replaceWith(iife)
          }
        }
      },
    },
  })
})
