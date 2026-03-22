import type { Config } from 'prettier'
import type { ShOptions } from 'sh-syntax'

export type { Config, ShOptions }

const baseOptions: Config = {
  semi: false,
  useTabs: false,
  singleQuote: true,
  checkIgnorePragma: true,
  objectWrap: 'preserve',
  singleAttributePerLine: true,
  experimentalTernaries: true,
  experimentalOperatorPosition: 'end',
  overrides: [
    {
      files: '.prettierrc',
      options: { parser: 'json' },
    },
  ],
  plugins: [import.meta.resolve('prettier-plugin-sh'), import.meta.resolve('@prettier/plugin-oxc')],
}

const shOptions: ShOptions = {}

const options: Config & ShOptions = {
  ...baseOptions,
  ...shOptions,
}

export default options
