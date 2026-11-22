/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin, ucodePluginVisitors } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixDollarInVariableName = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-dollar-in-variable-name',
    visitor: {
      Program(programPath) {
        renameBindingsInScope(programPath.scope)

        programPath.traverse(
          ucodePluginVisitors({
            Block: (path) => renameBindingsInScope(path.scope),
            BlockStatement: (path) => renameBindingsInScope(path.scope),
          }),
        )
      },
    },
  })
})

function renameBindingsInScope(scope: NodePath['scope']): void {
  const bindings = scope.bindings

  for (const name of Object.keys(bindings)) {
    if (name.includes('$')) {
      const newName = scope.generateUid(name.replaceAll('$', '_'))

      // if (scope.hasBinding(newName) || scope.hasGlobal(newName)) {
      //   newName = scope.generateUid(newName)
      // }

      scope.rename(name, newName)
    }
  }
}
