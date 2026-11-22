/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin, ucodePluginVisitors } from '../babel.ts'

export const pluginTransformUcodeOptimizationRemoveUnused: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-optimization-remove-unused',
    visitor: {
      Program: {
        exit(programPath) {
          let wasRemoved
          do {
            wasRemoved = false
            programPath.scope.crawl()

            programPath.traverse(
              ucodePluginVisitors({
                'VariableDeclarator|FunctionDeclaration'(p) {
                  const path = p as NodePath<t.VariableDeclarator | t.FunctionDeclaration>

                  let name
                  if (path.isFunctionDeclaration()) {
                    name = path.node.id?.name
                  } else if (path.node.id?.type === 'Identifier') {
                    name = path.node.id?.name
                  }

                  if (!name) return

                  const binding = path.scope.getBinding(name)
                  if (
                    binding &&
                    !binding.references &&
                    (binding.kind === 'const' || binding.kind === 'let' || binding.kind === 'hoisted') &&
                    path.get('init').isPure()
                  ) {
                    path.remove()
                    wasRemoved = true
                  }
                },
              }),
            )
          } while (wasRemoved)
        },
      },
    },
  })
})
