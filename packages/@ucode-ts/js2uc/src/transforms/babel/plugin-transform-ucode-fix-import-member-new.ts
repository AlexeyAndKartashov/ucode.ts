import { types } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'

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
}

export const pluginTransformUcodeFixImportMemberNew = (
  opts?: PluginTransformUcodeFixImportsNewOptions,
): ReturnType<typeof declare<PluginTransformUcodeFixImportsNewOptions>> =>
  declare<PluginTransformUcodeFixImportsNewOptions>((api) => {
    api.assertVersion(7)

    const { replacements: importReplacements = transformImportMemberNewReplacementsDefaults } = opts ?? {}

    type TModuleName = string

    const moduleNameByNamespace: {
      [namespace: string]: TModuleName
    } = {}

    return {
      name: 'transform-ucode-fix-import-member-new',
      visitor: {
        ImportDeclaration(path) {
          const moduleName = path.node.source.value
          const replacements = importReplacements[moduleName]
          if (!replacements) return

          let hasChanges = false

          const specifiers = path.node.specifiers.map((node) => {
            if (node.type === 'ImportSpecifier' && node.imported.type === 'Identifier') {
              const newImportedName = replacements[node.imported.name]
              if (!newImportedName) return node

              hasChanges = true

              return {
                ...node,
                imported: {
                  ...node.imported,
                  name: newImportedName,
                },
                local: node.local ?? types.identifier(node.imported.name),
              }
            } else if (node.type === 'ImportNamespaceSpecifier' && node.local.type == 'Identifier') {
              moduleNameByNamespace[node.local.name] = moduleName
            }

            return node
          })

          if (hasChanges) {
            path.replaceWith(types.importDeclaration(specifiers, path.node.source))
            path.scope.crawl()
          }
        },
        ExpressionStatement(path) {
          if (path.node.expression.type !== 'CallExpression' || path.node.expression.callee.type !== 'MemberExpression') return

          const { callee } = path.node.expression

          if (callee.object.type !== 'Identifier' || callee.property.type !== 'Identifier') return

          const calleeObject = callee.object.name
          const calleeProperty = callee.property.name

          if (!calleeObject || !calleeProperty || !moduleNameByNamespace[calleeObject]) return

          const moduleName = moduleNameByNamespace[calleeObject]
          const replaceTo = importReplacements[moduleName]?.[calleeProperty]

          if (!replaceTo) return

          const binding = path.scope.getBinding(calleeObject)
          const program = path.scope.getProgramParent()

          if (binding?.scope !== program) return

          path.replaceWith(
            types.expressionStatement({
              ...path.node.expression,
              callee: {
                ...path.node.expression.callee,
                property: {
                  type: 'Identifier',
                  name: replaceTo,
                },
              },
            }),
          )
          path.scope.crawl()
        },
      },
    }
  })
