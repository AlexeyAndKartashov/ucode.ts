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

type UnsupportedRegexpSyntax =
  | 'nonCapturingGroup'
  | 'namedGroup'
  | 'inlineModifier'
  | 'unsupportedEscape'
  | 'horizontalWhitespace'
  | 'newlineSequence'
  | 'classEscapeMacro'
  | 'unsupportedQuantifier'
  | 'otherGroup'

function unsupportedRegexpEscape(escaped: string | undefined): UnsupportedRegexpSyntax | undefined {
  if (escaped === 'h') return 'horizontalWhitespace'
  if (escaped === 'H') return 'horizontalWhitespace'
  if (escaped === 'R') return 'newlineSequence'
  if (escaped && 'AzZGkKpPNXg'.includes(escaped)) return 'unsupportedEscape'
  return undefined
}

function findUnsupportedRegexpSyntax(pattern: string): UnsupportedRegexpSyntax | undefined {
  for (let index = 0; index < pattern.length; index++) {
    const character = pattern[index]

    if (character === '\\') {
      const escaped = pattern[index + 1]
      const unsupportedEscape = unsupportedRegexpEscape(escaped)
      if (unsupportedEscape) return unsupportedEscape
      index++
      continue
    }

    if (character === '[') {
      // Ignore parentheses inside bracket expressions, including POSIX character
      // classes, collating elements, and equivalence classes.
      index++
      if (pattern[index] === '^') index++
      if (pattern[index] === ']') index++

      while (index < pattern.length && pattern[index] !== ']') {
        if (pattern[index] === '\\') {
          if ('dDwWsS'.includes(pattern[index + 1] ?? '')) return 'classEscapeMacro'

          const unsupportedEscape = unsupportedRegexpEscape(pattern[index + 1])
          if (unsupportedEscape) return unsupportedEscape
          index += 2
          continue
        }

        const bracketKind = pattern[index + 1]
        if (pattern[index] === '[' && (bracketKind === ':' || bracketKind === '.' || bracketKind === '=')) {
          const delimiter = pattern[index + 1]
          index += 2
          while (index < pattern.length && !(pattern[index] === delimiter && pattern[index + 1] === ']')) index++
          if (index < pattern.length) index++
        }

        index++
      }

      continue
    }

    if (character === '*' || character === '+' || character === '?') {
      if (pattern[index + 1] === '?' || pattern[index + 1] === '+') return 'unsupportedQuantifier'
      continue
    }

    if (character === '{') {
      const quantifier = /^\{\d+(?:,\d*)?\}/.exec(pattern.slice(index))?.[0]
      const modifier = quantifier ? pattern[index + quantifier.length] : undefined
      if (modifier === '?' || modifier === '+') return 'unsupportedQuantifier'
    }

    if (character !== '(' || pattern[index + 1] !== '?') continue

    const following = pattern[index + 2]
    if (following === ':') return 'nonCapturingGroup'
    if (following === '<') {
      return pattern[index + 3] === '=' || pattern[index + 3] === '!' ? 'otherGroup' : 'namedGroup'
    }
    if (following === 'P') {
      return pattern[index + 3] === '<' ? 'namedGroup' : 'otherGroup'
    }
    if (following === '=' || following === '!' || following === '>' || following === '#') return 'otherGroup'
    if (following && 'imsxU-'.includes(following)) {
      return 'inlineModifier'
    }

    return 'otherGroup'
  }

  return undefined
}

const noUnsupportedRegexpSyntax: Rule.RuleModule = {
  meta: {
    type: 'problem',
    docs: {
      description: 'Disallow regular expression syntax unsupported by ucode',
    },
    schema: [],
    messages: {
      nonCapturingGroup: 'This syntax is not supported in ucode regular expressions. Use a capturing group (...) instead of (?:...).',
      namedGroup:
        'This syntax is not supported in ucode regular expressions. Use a capturing group (...) and refer to it by its numeric position.',
      inlineModifier:
        'This syntax is not supported in ucode regular expressions. Pass supported flags to the regular expression instead of using inline modifiers.',
      unsupportedEscape:
        'This escape is not supported in ucode regular expressions. Use an ERE-compatible expression or an explicit POSIX character class where applicable.',
      horizontalWhitespace:
        'This escape is not supported in ucode regular expressions. Use [[:blank:]] for horizontal whitespace or [^[:blank:]] for its complement.',
      newlineSequence:
        'This escape is not supported in ucode regular expressions. Match line endings explicitly, for example with (\\r\\n|\\n|\\r).',
      classEscapeMacro:
        'ucode only expands \\d, \\w, and \\s (and their complements) outside bracket expressions. Inside [...], use POSIX classes such as [[:digit:]], [[:alnum:]_], or [[:space:]], or move the escape outside the bracket expression.',
      unsupportedQuantifier:
        'Lazy and possessive quantifiers are not supported in ucode regular expressions. Use a greedy quantifier or restructure the pattern.',
      otherGroup:
        'This syntax is not supported in ucode regular expressions. ERE has no direct equivalent; restructure the pattern or check the condition separately.',
    },
  },
  create(context) {
    function checkPattern(node: Rule.Node, pattern: string) {
      const syntax = findUnsupportedRegexpSyntax(pattern)
      if (syntax) context.report({ node, messageId: syntax })
    }

    return {
      Literal(node) {
        if (!('regex' in node)) return

        const regex = node.regex
        if (regex && typeof regex === 'object' && 'pattern' in regex && typeof regex.pattern === 'string') {
          checkPattern(node, regex.pattern)
        }
      },
      CallExpression(node) {
        if (node.callee.type !== 'Identifier' || node.callee.name !== 'regexp') return

        const argument = node.arguments[0]
        if (!argument || argument.type === 'SpreadElement') return

        if (argument.type === 'Literal' && typeof argument.value === 'string') {
          checkPattern(node, argument.value)
        } else if (argument.type === 'TemplateLiteral' && argument.expressions.length === 0) {
          const pattern = argument.quasis[0]?.value.cooked
          if (typeof pattern === 'string') checkPattern(node, pattern)
        }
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
        'no-unsupported-regexp-syntax': noUnsupportedRegexpSyntax,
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
    'ucode-ts/no-unsupported-regexp-syntax': 'error',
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
