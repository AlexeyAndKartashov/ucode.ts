import type { Config } from 'prettier'
import type { ShOptions } from 'sh-syntax'

const options: Config = {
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
  plugins: [
    'prettier-plugin-sh',
  ],
}

const optionsSh: ShOptions = {}

export default {
  ...options,
  ...optionsSh,
}
