import { describe, expect, it } from 'vitest'
import { babelTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixMemberExpressionNumber } from './plugin-transform-ucode-fix-member-expression-number.ts'

describe('plugin-transform-ucode-fix-member-expression-number', () => {
  const plugins = [
    pluginTransformUcodeFixMemberExpressionNumber
  ]
  const transform = async (str: string) => await babelTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`
      const obj = {
        123: 321,
        '321': 123,
      }
    `))
    .resolves
    .toMatchInlineSnapshot(`
      "const obj = {
        '123': 321,
        '321': 123
      };"
    `)
  })
})
