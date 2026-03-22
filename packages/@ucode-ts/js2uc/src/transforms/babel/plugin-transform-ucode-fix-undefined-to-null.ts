import { types } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'

/**
 * `undefined` => `null`
 *
 * `void 0` => `null`
 */
export const pluginTransformUcodeFixUndefinedToNull = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-undefined-to-null',
    visitor: {
      Identifier(path) {
        // `undefined` => `null`
        if (path.node.name === 'undefined' && !path.scope.getBinding('undefined')) {
          path.replaceWith(types.nullLiteral())
        }
      },
      UnaryExpression(path) {
        // `void 0` => `null`
        if (path.node.operator === 'void' && types.isNumericLiteral(path.node.argument) && path.node.argument.value === 0) {
          path.replaceWith(types.nullLiteral())
        }
      },
    },
  }
})
