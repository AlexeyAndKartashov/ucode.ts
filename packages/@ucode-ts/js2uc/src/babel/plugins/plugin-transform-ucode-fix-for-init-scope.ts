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

  function getLoopVarNames(loopPath: NodePath<t.Node>): string[] {
    const initPath =
      loopPath.isForStatement() ? loopPath.get('init')
      : loopPath.isForXStatement() ? loopPath.get('left')
      : null

    if (!initPath || !initPath.isVariableDeclaration() /* || initPath.node.kind !== 'let' */) {
      return []
    }

    return Object.keys(initPath.getBindingIdentifiers())
  }

  return ucodePlugin<PluginState>({
    name: 'transform-ucode-fix-for-init-scope',
    pre() {
      this.wrappedFns = new WeakSet()
    },
    visitor: {
      'FunctionExpression|ArrowFunctionExpression|ObjectMethod'(p) {
        const path = p as NodePath<t.FunctionExpression | t.ArrowFunctionExpression | t.ObjectMethod>
        if (this.wrappedFns.has(path.node)) return
        if (path.isObjectMethod() && path.node.kind !== 'method') return

        const parentFn = path.getFunctionParent()
        if (parentFn && parentFn.findParent((p) => p.isLoop())) {
          return
        }

        const enclosingLoops: Array<NodePath<t.Node>> = []
        let curr: NodePath<t.Node> | null = path.parentPath
        let prev: NodePath<t.Node> = path

        while (curr) {
          if (curr.isLoop() && prev.key === 'body') {
            enclosingLoops.push(curr)
          }
          prev = curr
          curr = curr.parentPath
        }

        if (enclosingLoops.length === 0) return

        enclosingLoops.reverse()

        const varsToPass = new Set<string>()

        for (const loopPath of enclosingLoops) {
          const loopVars = getLoopVarNames(loopPath)

          for (const varName of loopVars) {
            if (path.scope.hasOwnBinding(varName)) continue

            const binding = loopPath.scope.getBinding(varName)
            if (!binding) continue

            const allRefs = [...binding.referencePaths, ...binding.constantViolations]

            const isUsedInFn = allRefs.some((refPath) => refPath === path || refPath.isDescendant(path))

            if (isUsedInFn) {
              varsToPass.add(varName)
            }
          }
        }

        if (varsToPass.size === 0) return

        const names = [...varsToPass]
        const params = names.map((name) => t.identifier(name))
        const args = [...params]

        this.wrappedFns.add(path.node)

        if (path.node.type === 'ObjectMethod') {
          const funcExpr = t.functionExpression(null, path.node.params, path.node.body, path.node.generator, path.node.async)
          this.wrappedFns.add(funcExpr)

          const iife = t.callExpression(t.arrowFunctionExpression(params, funcExpr), args)

          path.replaceWith(t.objectProperty(path.node.key, iife, path.node.computed))
        } else {
          const iife = t.callExpression(t.arrowFunctionExpression(params, path.node), args)

          path.replaceWith(iife)
        }
      },
    },
  })
})
