import { types } from '@babel/core'
import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeAdvancedConsoleToPrintWarn = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-advanced-console-to-print-warn',
    visitor: {
      CallExpression(path) {
        const { callee, arguments: args } = path.node

        if (
          types.isMemberExpression(callee) &&
          types.isIdentifier(callee.object, { name: 'console' }) &&
          types.isIdentifier(callee.property)
        ) {
          const methodName = callee.property.name
          let targetFunc: 'print' | 'warn' | null = null

          if (['log', 'info', 'debug'].includes(methodName)) {
            targetFunc = 'print'
          } else if (['warn', 'error'].includes(methodName)) {
            targetFunc = 'warn'
          }

          if (targetFunc) {
            const finalArgs: any[] = []

            for (let i = 0; i < args.length; i++) {
              const arg = args[i]

              if (types.isSpreadElement(arg)) {
                // `...arr` => `arr.join(' ')`
                finalArgs.push(
                  types.callExpression(
                    types.identifier('join'),
                    [types.stringLiteral(' '), arg.argument]
                  )
                )
              } else {
                finalArgs.push(arg)
              }

              // ' ' between args
              if (i < args.length - 1) {
                finalArgs.push(types.stringLiteral(' '))
              }
            }

            // '\n' to last arg
            finalArgs.push(types.stringLiteral('\n'))

            path.replaceWith(
              types.callExpression(types.identifier(targetFunc), finalArgs)
            )
          }
        }
      },
    },
  }
})
