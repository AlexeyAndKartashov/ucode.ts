/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export interface PluginTransformUcodeFixImportsNewOptions {
  replacements?: {
    [moduleName: string]: {
      [from: string]: string
    }
  }
}

export const transformImportMemberNewReplacementsDefaults: PluginTransformUcodeFixImportsNewOptions['replacements'] = {
  uclient: {
    _new: 'new',
    create: 'new',
  },
  struct: {
    _new: 'new',
    create: 'new',
  },
  io: {
    _new: 'new',
    create: 'new',
  },
  netaddr: {
    _new: 'new',
    create: 'new',
  },
}

interface PluginState {
  moduleNameByNamespace: {
    [namespace: string]: TModuleName
  }
}
type TModuleName = string

export const pluginTransformUcodeFixImportMemberNew = (opts?: PluginTransformUcodeFixImportsNewOptions) =>
  declare<PluginTransformUcodeFixImportsNewOptions>((api) => {
    api.assertVersion(7)

    const { replacements: importReplacements = transformImportMemberNewReplacementsDefaults } = opts ?? {}

    return ucodePlugin<PluginState>({
      name: 'transform-ucode-fix-import-member-new',
      pre() {
        this.moduleNameByNamespace = {}
      },
      visitor: {
        ImportDeclaration(path, state) {
          const moduleName = path.node.source.value
          const replacements = importReplacements[moduleName]
          if (!replacements) return

          path.node.specifiers.forEach((node) => {
            if (node.type === 'ImportSpecifier' && node.imported.type === 'Identifier') {
              const newImportedName = replacements[node.imported.name]
              if (!newImportedName) return

              node.imported.name = newImportedName

              if (!node.local) {
                node.local = t.identifier(newImportedName)
              }
            } else if (node.type === 'ImportNamespaceSpecifier' && node.local.type === 'Identifier') {
              state.moduleNameByNamespace[node.local.name] = moduleName
            }
          })
        },

        ExpressionStatement(path, state) {
          if (path.node.expression.type !== 'CallExpression' || path.node.expression.callee.type !== 'MemberExpression') return

          const { callee } = path.node.expression

          if (callee.object.type !== 'Identifier' || callee.property.type !== 'Identifier') return

          const calleeObject = callee.object.name
          const calleeProperty = callee.property.name

          if (!calleeObject || !calleeProperty || !state.moduleNameByNamespace[calleeObject]) return

          const moduleName = state.moduleNameByNamespace[calleeObject]
          const replaceTo = importReplacements[moduleName]?.[calleeProperty]

          if (!replaceTo) return

          const binding = path.scope.getBinding(calleeObject)
          const program = path.scope.getProgramParent()

          if (binding?.scope !== program) return

          callee.property.name = replaceTo
        },
      },
    })
  })
