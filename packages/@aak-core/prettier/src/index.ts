/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/*
 * Copyright 2026 Your Name
 * Licensed under the Apache License, Version 2.0
 * apache.org
 */
import type { PluginConfig as SortImportsConfig } from '@trivago/prettier-plugin-sort-imports'
import type { Config } from 'prettier'
import type { ShOptions } from 'sh-syntax'

export type { Config, ShOptions, SortImportsConfig }

const base: Config = {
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
    // import.meta.resolve('./plugin-license.js'),
    // import.meta.resolve('prettier-plugin-package'),
    import.meta.resolve('prettier-plugin-sh'),
    // todo: https://github.com/trivago/prettier-plugin-sort-imports/pull/398
    // import.meta.resolve('@prettier/plugin-oxc'),
    import.meta.resolve('@trivago/prettier-plugin-sort-imports'),
  ],
}

const sh: ShOptions = {}

const sortImports: SortImportsConfig = {
  importOrder: [
    // '<BUILTIN_MODULES>',
    '<THIRD_PARTY_TS_TYPES>',
    '<THIRD_PARTY_MODULES>',
    '^[./]',
  ],
  importOrderSeparation: false,
  importOrderSortSpecifiers: true,
  importOrderGroupNamespaceSpecifiers: true,
}

const options: Config & ShOptions & SortImportsConfig = {
  ...base,
  ...sh,
  ...sortImports,
}

export default options
