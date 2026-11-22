/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeAdvancedConsoleToPrintWarn = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-advanced-console-to-print-warn',
    visitor: {
      CallExpression(path) {
        const { callee, arguments: args } = path.node

        if (
          t.isMemberExpression(callee) &&
          t.isIdentifier(callee.object, { name: 'console' }) &&
          t.isIdentifier(callee.property) &&
          !path.scope.hasBinding(callee.object.name)
        ) {
          const methodName = callee.property.name
          let targetFunc: 'print' | 'warn' | null = null

          if (['log', 'info', 'debug'].includes(methodName)) {
            targetFunc = 'print'
          } else if (['warn', 'error'].includes(methodName)) {
            targetFunc = 'warn'
          }

          if (targetFunc) {
            const finalArgs: (t.ArgumentPlaceholder | t.SpreadElement | t.Expression)[] = []

            for (let i = 0; i < args.length; i++) {
              const arg = args[i]!

              if (t.isSpreadElement(arg)) {
                // `...arr` => `arr.join(' ')`
                finalArgs.push(t.callExpression(t.identifier('join'), [t.stringLiteral(' '), arg.argument]))
              } else {
                finalArgs.push(arg)
              }

              // ' ' between args
              if (i < args.length - 1) {
                finalArgs.push(t.stringLiteral(' '))
              }
            }

            // '\n' to last arg
            finalArgs.push(t.stringLiteral('\n'))

            path.replaceWith(t.callExpression(t.identifier(targetFunc), finalArgs))
          }
        }
      },
    },
  })
})
