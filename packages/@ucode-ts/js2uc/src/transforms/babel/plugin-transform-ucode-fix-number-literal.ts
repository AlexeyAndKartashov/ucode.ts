import { types } from '@babel/core'
import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeFixNumberLiteral = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-number-literal',
    visitor: {
      NumericLiteral(path) {
        if (typeof path.node.extra?.['raw'] === 'string' && path.node.extra['raw'].includes('_')) {
          // just delete `extra.raw` - babel will generate number from `node.value`
          delete path.node.extra['raw']
        }
      },

      BigIntLiteral(path) {
        const valueStr = path.node.value.toString()
        const bigIntValue = BigInt(valueStr)

        if (
          bigIntValue <= BigInt(Number.MAX_SAFE_INTEGER) &&
          bigIntValue >= BigInt(Number.MIN_SAFE_INTEGER)
        ) {
          path.replaceWith(types.numericLiteral(Number(bigIntValue)))
        } else {
          path.replaceWith(
            types.callExpression(
              types.identifier('int'), // `int('...')`
              [types.stringLiteral(bigIntValue.toString(10))]
            )
          )
        }
      },
    },
  }
})
