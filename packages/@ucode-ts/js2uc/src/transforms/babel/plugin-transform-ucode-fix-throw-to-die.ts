import { types } from '@babel/core'
import { declare } from "@babel/helper-plugin-utils"

export const pluginTransformUcodeFixThrow2Die = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-throw-to-die',
    visitor: {
      ThrowStatement(path) {
        path.replaceWith(types.callExpression(types.identifier('die'), [path.node.argument]))
      },
    },
  }
})
