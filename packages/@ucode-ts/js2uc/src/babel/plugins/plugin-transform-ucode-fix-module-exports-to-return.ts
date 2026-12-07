/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixModuleExportsToReturn = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-fix-module-exports-to-return',
    visitor: {
      Program: {
        exit(path) {
          const hasModuleExports = path.get('body').some((stmt) => {
            if (stmt.isExpressionStatement()) {
              const expr = stmt.get('expression')
              if (expr.isAssignmentExpression() && expr.node.operator === '=') {
                const left = expr.get('left')
                if (
                  left.isMemberExpression() &&
                  left.node.object.type === 'Identifier' &&
                  left.node.object.name === 'module' &&
                  left.node.property.type === 'Identifier' &&
                  left.node.property.name === 'exports'
                ) {
                  const binding = left.scope.getBinding(left.node.object.name)
                  if (!binding) return true
                }
              }
            }

            return false
          })

          if (!hasModuleExports) return

          // for (const name of ['module', 'exports'] as const) {
          //   const binding = path.scope.getBinding(name)
          //   if (binding) {
          //     throw binding.path.buildCodeFrameError(`Top-level variable '${name}' is reserved and cannot be declared here`)
          //   }
          // }

          const initModule = t.variableDeclaration('const', [
            t.variableDeclarator(
              t.identifier('module'),
              t.objectExpression([t.objectProperty(t.identifier('exports'), t.objectExpression([]))]),
            ),
          ])

          const initExports = t.variableDeclaration('let', [
            t.variableDeclarator(
              t.objectPattern([t.objectProperty(t.identifier('exports'), t.identifier('exports'), false, true)]),
              t.identifier('module'),
            ),
          ])

          const returnStmt = t.returnStatement(t.memberExpression(t.identifier('module'), t.identifier('exports')))

          path.unshiftContainer('body', [initModule, initExports])
          path.pushContainer('body', returnStmt)
        },
      },
    },
  })
})
