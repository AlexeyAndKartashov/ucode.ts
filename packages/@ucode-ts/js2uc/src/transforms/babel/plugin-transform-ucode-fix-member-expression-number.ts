import { types } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'

export const pluginTransformUcodeFixMemberExpressionNumber = declare((api) => {
  api.assertVersion(7)

  return {
    name: 'transform-ucode-fix-member-expression-number',
    visitor: {
      ObjectProperty({ node }) {
        if (types.isNumericLiteral(node.key)) {
          node.key = types.stringLiteral(`${node.key.value}`)
        }
      },
    },
  }
})
