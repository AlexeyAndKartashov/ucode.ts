import { types } from '@babel/core'
import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeFixExportFunction = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-export-function',
    visitor: {
      ExportNamedDeclaration(path) {
        if (types.isFunctionDeclaration(path.node.declaration)) {
          path.insertAfter(types.emptyStatement());
        }
      },

      ExportDefaultDeclaration(path) {
        const declaration = path.get('declaration')

        if (declaration.isFunctionDeclaration()) {
          const { node } = declaration
          // generating name if function is anonymous
          const id = node.id || path.scope.generateUidIdentifier('defaultExportFunction')

          const funcDeclaration = types.functionDeclaration(
            id,
            node.params,
            node.body,
            node.generator,
            node.async
          )

          path.insertBefore(funcDeclaration)

          // semicolon after function
          path.insertBefore(types.emptyStatement())

          // from: `export default function() {}`
          // to: `function defaultExportFunction_() {}; export default defaultExportFunction_;`
          path.replaceWith(types.exportDefaultDeclaration(id))
        }
      },
    },
  }
})
