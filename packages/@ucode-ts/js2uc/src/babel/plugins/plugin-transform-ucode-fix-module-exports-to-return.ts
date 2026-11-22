/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixModuleExportsToReturn = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-fix-module-exports-to-return',
    visitor: {
      Program: {
        exit(path) {
          const body = path.get('body')
          const exportsMap = new Map<string, t.Expression>()
          const toRemove: NodePath[] = []

          body.forEach((stmt) => {
            if (stmt.isExpressionStatement() && t.isAssignmentExpression(stmt.node.expression)) {
              const { left, right } = stmt.node.expression

              // `module.exports = { ... }`
              if (
                t.isMemberExpression(left) &&
                t.isIdentifier(left.object, { name: 'module' }) &&
                t.isIdentifier(left.property, { name: 'exports' }) &&
                !stmt.scope.hasBinding('module')
              ) {
                if (t.isObjectExpression(right)) {
                  right.properties.forEach((prop) => {
                    if (t.isObjectProperty(prop) && t.isIdentifier(prop.key)) {
                      exportsMap.set(prop.key.name, t.cloneNode(prop.value as t.Expression, true))
                    }
                  })
                } else {
                  // `module.exports = ...` => `export default ...`
                  exportsMap.set('default', t.cloneNode(right, true))
                }
                toRemove.push(stmt)
              }

              // `exports.asd = 123`
              else if (
                t.isMemberExpression(left) &&
                t.isIdentifier(left.object, { name: 'exports' }) &&
                t.isIdentifier(left.property) &&
                !stmt.scope.hasBinding('exports')
              ) {
                exportsMap.set(left.property.name, t.cloneNode(right, true))
                toRemove.push(stmt)
              }

              // `exports = { ... }`
              else if (t.isIdentifier(left, { name: 'exports' }) && !stmt.scope.hasBinding('exports')) {
                if (t.isObjectExpression(right)) {
                  right.properties.forEach((prop) => {
                    if (t.isObjectProperty(prop) && t.isIdentifier(prop.key)) {
                      exportsMap.set(prop.key.name, t.cloneNode(prop.value as t.Expression, true))
                    }
                  })
                }
                toRemove.push(stmt)
              }
            }
          })

          toRemove.forEach((p) => p.remove())

          if (exportsMap.size > 0) {
            const properties = [...exportsMap.entries()].map(([key, value]) => {
              return t.objectProperty(t.identifier(key), value)
            })

            path.pushContainer('body', t.returnStatement(t.objectExpression(properties)))
          }
        },
      },
    },
  })
})
