import { describe, expect, it } from 'vitest'
import { babelTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixDollarInVariableName } from './plugin-transform-ucode-fix-dollar-in-variable-name.ts'

describe('plugin-transform-ucode-fix-dollar-in-variable-name', () => {
  const plugins = [
    pluginTransformUcodeFixDollarInVariableName
  ]
  const transform = async (str: string) => await babelTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(transform(`
      const $var_name = 123
      const $$var_name = 123
      const var$name = 123
      const var$$name = 123
      const var_name$ = 123
      const var_name$$ = 123
    `))
    .resolves
    .toMatchInlineSnapshot(`
      "const _var_name = 123;
      const __var_name = 123;
      const var_name = 123;
      const var__name = 123;
      const var_name_ = 123;
      const var_name__ = 123;"
    `)
  })
})
