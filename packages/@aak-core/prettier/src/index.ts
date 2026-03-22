import type { Config } from 'prettier'
import type { ShOptions } from 'sh-syntax'
import * as prettierPluginOxc from "@prettier/plugin-oxc"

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
  plugins: [
    'prettier-plugin-sh',
    prettierPluginOxc,
  ],
}

const shOptions: ShOptions = {}

const options: Config & ShOptions = {
  ...baseOptions,
  ...shOptions,
}

export default options
