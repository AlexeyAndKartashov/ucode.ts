import { describe, expect, it } from 'vitest'
import { babelTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixThrow2Die } from './plugin-transform-ucode-fix-throw-to-die.ts'

describe('plugin-transform-ucode-fix-throw-to-die', () => {
  const plugins = [
    pluginTransformUcodeFixThrow2Die
  ]
  const transform = async (str: string) => await babelTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`throw 'message'`)).resolves.toMatchInlineSnapshot(`"die('message');"`)
  })
})
