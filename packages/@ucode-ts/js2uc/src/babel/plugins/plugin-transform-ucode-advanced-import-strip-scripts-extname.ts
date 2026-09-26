import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

const extnameRE = /\.[mc]?[jt]s$/
export const stripSourceScriptExtensions = (path: string): string => path.replace(extnameRE, '')

export const pluginTransformUcodeAdvancedImportStripScriptsExtname: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-advanced-import-strip-scripts-extname',
    visitor: {
      ImportDeclaration(path) {
        path.node.source.value = stripSourceScriptExtensions(path.node.source.value)
      },
      CallExpression(path) {
        const callee = path.get('callee')

        if (callee.isIdentifier({ name: 'loadfile' }) || callee.isIdentifier({ name: 'require' })) {
          const arg = path.get('arguments.0')
          if (arg && arg.isStringLiteral()) {
            arg.node.value = stripSourceScriptExtensions(arg.node.value)
            // arg.replaceWith(types.stringLiteral(fixImportSource(arg.node.value)));
          }
        }
      },
    },
  })
})
