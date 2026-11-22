/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

type TImportSpecifierLocalName = string
type TImportSourceValue = string

interface PluginState {
  importedSpecifiers?: Map<TImportSpecifierLocalName, TImportSourceValue>
}

export const pluginTransformUcodeFixExportFrom = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin<PluginState>({
    name: 'transform-ucode-fix-export-from',
    pre() {
      this.importedSpecifiers = new Map<string, string>()
    },
    visitor: {
      ImportDeclaration(path, state) {
        path.node.specifiers.forEach((spec) => {
          state.importedSpecifiers!.set(spec.local.name, path.node.source.value)
        })
      },

      ExportAllDeclaration(path) {
        throw path.buildCodeFrameError('ucode does not support `export *`')
      },

      ExportDefaultDeclaration(path, state) {
        if (!t.isIdentifier(path.node.declaration)) return

        const { name } = path.node.declaration
        const source = state.importedSpecifiers!.get(name)

        if (!source) return

        // middle variable needed for ucode
        const middleVar = path.scope.generateUidIdentifier(`${source}_${name}`)

        path.node.declaration = middleVar

        const inserted = path.replaceWithMultiple([
          t.variableDeclaration('const', [t.variableDeclarator(middleVar, t.identifier(name))]),
          path.node,
        ])
        inserted[1]?.skip()
      },

      ExportNamedDeclaration(path, state) {
        // export { a } from 'mod'
        if (path.node.source) {
          const sourceValue = path.node.source.value
          const newSpecifiers: Array<t.ImportSpecifier | t.ImportDefaultSpecifier> = []
          const definitions: t.VariableDeclarator[] = []

          path.node.specifiers.forEach((spec) => {
            if (!t.isExportSpecifier(spec)) return

            const localName = spec.local.name
            const isDefault = localName === 'default'

            const importedIdent = path.scope.generateUidIdentifier(`${sourceValue}_${localName}`)

            if (isDefault) {
              newSpecifiers.push(t.importDefaultSpecifier(importedIdent))
            } else {
              newSpecifiers.push(t.importSpecifier(importedIdent, t.identifier(localName)))
            }

            // middle variable needed for ucode
            const middleVar = path.scope.generateUidIdentifier(importedIdent.name)
            definitions.push(t.variableDeclarator(middleVar, importedIdent))

            // refresh export
            spec.local = middleVar
          })

          const program = path.scope.getProgramParent().path
          if (program.isProgram()) {
            program.unshiftContainer('body', t.importDeclaration(newSpecifiers, t.stringLiteral(sourceValue)))
          }

          path.node.source = null

          // prettier-ignore
          const inserted = path.replaceWithMultiple([
            t.variableDeclaration('const', definitions),
            path.node,
          ])
          inserted[1]?.skip()
        }
        // `export { a }` where 'a' was imported early in same file
        else {
          const definitions: t.VariableDeclarator[] = []

          path.node.specifiers.forEach((spec) => {
            if (!t.isExportSpecifier(spec)) return

            const source = state.importedSpecifiers!.get(spec.local.name)
            if (!source) return

            const middleVar = path.scope.generateUidIdentifier(`${source}_${spec.local.name}`)
            definitions.push(t.variableDeclarator(middleVar, t.identifier(spec.local.name)))

            spec.local = middleVar
          })

          if (definitions.length > 0) {
            // prettier-ignore
            const inserted = path.replaceWithMultiple([
              t.variableDeclaration('const', definitions),
              path.node,
            ])
            inserted[1]?.skip()
          }
        }
      },

      // ImportDeclaration(path, state) {
      //   path.node.specifiers.forEach((spec) => {
      //     state.importedSpecifiers!.set(spec.local.name, path.node.source.value)
      //   })
      // },
      // ExportDefaultDeclaration(path, state) {
      //   if (path.node.declaration.type !== 'Identifier') return

      //   const { name } = path.node.declaration

      //   const importSourceName = state.importedSpecifiers!.get(name)
      //   if (!importSourceName) return

      //   const middleVarName = path.scope.generateUidIdentifier(`${importSourceName}_${name}`)

      //   const defNode = types.variableDeclaration('const', [
      //     types.variableDeclarator(middleVarName, types.identifier(name)),
      //   ])
      //   path.insertBefore(defNode)

      //   path.node.declaration.name = middleVarName.name
      // },
      // ExportNamedDeclaration(path, state) {
      //   // console.log(inspect(path.node))
      //   if (path.node.source) {
      //     const newImportSpecifiers: Array<types.ImportSpecifier | types.ImportDefaultSpecifier> = []
      //     const exportSourceName = path.node.source.value

      //     const definitions: Array<[middleVarName: types.Identifier, exportedVarName: types.Identifier]> = []

      //     path.node.specifiers.forEach((spec) => {
      //       switch (spec.type) {
      //         case 'ExportSpecifier': {
      //           const exportLocalName = spec.local.name
      //           const isExportedNameStringLiteral = spec.exported.type === 'StringLiteral'
      //           const isDefaultExport = exportLocalName === 'default'

      //           let importedSpecifierName: string

      //           if (isDefaultExport) {
      //             const importedDefaultIdentifier = path.scope.generateUidIdentifier(`${exportSourceName}`)

      //             importedSpecifierName = importedDefaultIdentifier.name
      //             newImportSpecifiers.push(types.importDefaultSpecifier(importedDefaultIdentifier))
      //           } else {
      //             const importedIdentifier = path.scope.generateUidIdentifier(`${exportSourceName}_${exportLocalName}`)

      //             importedSpecifierName = importedIdentifier.name
      //             newImportSpecifiers.push(
      //               types.importSpecifier(
      //                 importedIdentifier,
      //                 // prettier-ignore
      //                 isExportedNameStringLiteral
      //                   ? types.stringLiteral(spec.local.name)
      //                   : types.identifier(spec.local.name),
      //               ),
      //             )
      //           }

      //           const middleVarName = path.scope.generateUidIdentifier(`${importedSpecifierName}`)

      //           definitions.push([middleVarName, types.identifier(importedSpecifierName)])
      //           spec.local.name = middleVarName.name

      //           break
      //         }
      //       }
      //     })

      //     if (newImportSpecifiers) {
      //       const programPath = path.findParent((p) => p.isProgram()) as babel.NodePath<types.Program> | null
      //       const importDeclaration = types.importDeclaration(newImportSpecifiers, types.stringLiteral(exportSourceName))

      //       programPath && programPath.unshiftContainer('body', importDeclaration)
      //       path.node.source = null
      //     }

      //     if (definitions.length) {
      //       const defNode = types.variableDeclaration(
      //         'const',
      //         definitions.map(([middleVarName, exportedVarName]) => types.variableDeclarator(middleVarName, exportedVarName)),
      //       )
      //       path.insertBefore(defNode)
      //     }
      //   } else {
      //     const definitions: Array<[middleVarName: types.Identifier, exportedVarName: types.Identifier]> = []

      //     path.node.specifiers.forEach((spec) => {
      //       switch (spec.type) {
      //         case 'ExportSpecifier': {
      //           const { name } = spec.local

      //           const importSourceName = state.importedSpecifiers!.get(name)
      //           if (!importSourceName) return

      //           const middleVarName = path.scope.generateUidIdentifier(`${importSourceName}_${name}`)

      //           definitions.push([middleVarName, types.identifier(name)])
      //           spec.local.name = middleVarName.name

      //           break
      //         }
      //       }
      //     })

      //     if (definitions.length) {
      //       const defNode = types.variableDeclaration(
      //         'const',
      //         definitions.map(([middleVarName, exportedVarName]) => types.variableDeclarator(middleVarName, exportedVarName)),
      //       )
      //       path.insertBefore(defNode)
      //     }
      //   }
      // },
    },
  })
})
