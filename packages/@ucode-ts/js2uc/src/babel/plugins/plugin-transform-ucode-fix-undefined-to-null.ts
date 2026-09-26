import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

/**
 * `undefined` => `null`
 *
 * `void 0` => `null`
 */
export const pluginTransformUcodeFixUndefinedToNull = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-undefined-to-null',
    visitor: {
      Identifier(path) {
        // `undefined` => `null`
        if (path.node.name === 'undefined' && path.isReferencedIdentifier() && !path.scope.getBinding('undefined')) {
          path.replaceWith(t.nullLiteral())
        }
      },
      UnaryExpression(path) {
        // `void 0` => `null`
        if (path.node.operator === 'void' && t.isNumericLiteral(path.node.argument) && path.node.argument.value === 0) {
          path.replaceWith(t.nullLiteral())
        }
      },
    },
  })
})
