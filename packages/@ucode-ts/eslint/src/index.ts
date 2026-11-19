import type { Linter } from 'eslint'
import config from '@aak-core/eslint'
import { defineConfig } from 'eslint/config'

const wellKnownSymbols = [
  'asyncDispose',
  'asyncIterator',
  'dispose',
  'hasInstance',
  'isConcatSpreadable',
  'iterator',
  'match',
  'matchAll',
  'replace',
  'search',
  'species',
  'split',
  'toPrimitive',
  'toStringTag',
  'unscopables',
]

const compatibility: Linter.Config = {
  name: '@ucode-ts/eslint/compatibility',
  files: ['**/*.{ts,cts,mts,tsx}'],
  ignores: ['**/*.d.{ts,cts,mts}'],
  rules: {
    '@typescript-eslint/no-require-imports': ['error', { allowAsImport: true }],
    '@typescript-eslint/no-this-alias': ['error', { allowedNames: ['self', '_self'] }],
    'no-restricted-syntax': [
      'error',
      {
        selector: 'UnaryExpression[operator="typeof"]',
        message: 'ucode type names differ from JavaScript typeof results. Use type() or a ucode type guard.',
      },
      {
        selector: 'BinaryExpression[operator="instanceof"]',
        message: 'Do not use JavaScript instanceof in ucode.',
      },
      {
        selector: ':matches(ClassDeclaration[declare!=true], ClassExpression):not(TSModuleDeclaration[declare=true] *), NewExpression',
        message: 'JavaScript classes are not supported in ucode.',
      },
      {
        selector: 'Property[kind=/^(get|set)$/]',
        message: 'JavaScript accessor properties are not supported in ucode. Use ordinary methods instead.',
      },
      {
        selector: ':matches(AwaitExpression, ForOfStatement[await=true])',
        message: 'Await is not supported in ucode.',
      },
      {
        selector: ':function[async=true]',
        message: 'Async functions are not supported in ucode.',
      },
      {
        selector: ':function[generator=true]',
        message: 'Generator functions are not supported in ucode.',
      },
      {
        selector: 'VariableDeclaration[kind=/^(await )?using$/]',
        message: 'Explicit resource management (using and await using) is not supported in ucode.',
      },
      {
        selector: 'LabeledStatement',
        message: 'JavaScript statement labels are not supported in ucode.',
      },
    ],
    'no-restricted-properties': [
      'error',
      ...wellKnownSymbols.map((property) => ({
        object: 'Symbol',
        property,
        message: 'JavaScript well-known symbols are not supported in ucode.',
      })),
      { property: '__defineGetter__', message: 'JavaScript accessor properties are not supported in ucode.' },
      { property: '__defineSetter__', message: 'JavaScript accessor properties are not supported in ucode.' },
    ],
  },
}

const ucode: Linter.Config[] = defineConfig(config, compatibility)

export default ucode
export { compatibility }
