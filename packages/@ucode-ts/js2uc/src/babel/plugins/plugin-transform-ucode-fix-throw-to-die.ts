import { types } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixThrow2Die = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-throw-to-die',
    visitor: {
      ThrowStatement(path) {
        path.replaceWith(types.callExpression(types.identifier('die'), [path.node.argument]))
      },
    },
  })
})
