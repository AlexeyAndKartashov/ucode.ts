/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Linter, Rule } from 'eslint'
import js from '@eslint/js'
import { defineConfig } from 'eslint/config'
import tseslint from 'typescript-eslint'

const noImplicitUndefinedArguments: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow implicit uses of undefined and arguments',
    },
    schema: [],
    messages: {
      undefined: 'Do not use the implicit global "undefined".',
      arguments: 'Do not use the implicit "arguments" binding.',
    },
  },
  create(context) {
    const sourceCode = context.sourceCode

    return {
      'Program:exit'(program) {
        const globalScope = sourceCode.getScope(program)
        const scopes = [globalScope]

        function reportReferences(references: typeof globalScope.through) {
          for (const reference of references) {
            const identifier = reference.identifier
            const name = identifier.name

            if (identifier.type !== 'Identifier' || (name !== 'undefined' && name !== 'arguments')) {
              continue
            }

            context.report({ node: identifier, messageId: name })
          }
        }

        while (scopes.length) {
          const scope = scopes.pop()!

          for (const variable of scope.variables) {
            if ((variable.name === 'undefined' || variable.name === 'arguments') && variable.defs.length === 0) {
              reportReferences(variable.references)
            }
          }

          scopes.push(...scope.childScopes)
        }

        reportReferences(globalScope.through)
      },
    }
  },
}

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

const base: Linter.Config[] = defineConfig({
  name: '@ucode-ts/eslint/base',
  extends: [js.configs.recommended, tseslint.configs.recommended],
  plugins: {
    'ucode-ts': {
      rules: {
        'no-implicit-undefined-arguments': noImplicitUndefinedArguments,
      },
    },
  },
  rules: {
    '@typescript-eslint/no-explicit-any': 'warn',
    '@typescript-eslint/no-unused-expressions': ['error', { allowShortCircuit: true }],
    '@typescript-eslint/no-unused-vars': ['error', { args: 'all', argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
    '@typescript-eslint/no-require-imports': ['error', { allowAsImport: true }],
    '@typescript-eslint/no-this-alias': ['error', { allowedNames: ['self', '_self'] }],
    'no-shadow-restricted-names': 'off',
    'no-var': 'error',
    'no-debugger': 'error',
    'ucode-ts/no-implicit-undefined-arguments': 'error',
    'no-restricted-syntax': [
      'error',
      {
        selector: 'UnaryExpression[operator="typeof"]',
        message: 'Ucode type names differ from JavaScript typeof results. Use type() or a ucode type guard.',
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
})
const lib: Linter.Config[] = defineConfig(
  { ignores: ['dist/**'] },
  {
    files: ['src/**/*.{ts,cts,mts,tsx}'],
    extends: base,
  },
)
const ucode: Linter.Config[] = defineConfig(
  { ignores: ['dist/**'] },
  {
    files: ['ts/**/*.{ts,cts,mts,tsx}'],
    extends: base,
  },
)

export default ucode
export { base, lib }
