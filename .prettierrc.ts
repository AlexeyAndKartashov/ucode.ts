// import { parsers as prettierParsers } from 'prettier/plugins/babel'
import type { Config } from 'prettier'
import type { ShOptions } from 'sh-syntax'
// import * as babel from '@babel/core'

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
    // {
    //   files: ['*.uc', '*.ucode'],
    //   options: {
    //     parser: 'babel',
    //     semi: true,
    //     trailingComma: 'none',
    //     arrowParens: 'always',
    //   },
    // },
  ],
  plugins: [
    'prettier-plugin-sh',
    // {
    //   languages: [{
    //     name: 'ucode',
    //     aliases: ["uc"],
    //     parsers: ['ucode'],
    //     extensions: ['.uc', '.ucode'],
    //     aceMode: 'javacript',
    //     codemirrorMode: "javascript",
    //     codemirrorMimeType: "text/javascript",
    //     interpreters: ['ucode'],
    //     vscodeLanguageIds: ["javascript"],
    //     linguistLanguageId: 183,
    //   }],
    //   parsers: {
    //     ucode: {
    //       ...prettierParsers.babel,
    //       async parse(text, options) {
    //         console.log('filepath', options.filepath);

    //         return await prettierParsers.babel.parse(text, options)

    //         Object.assign(options, {
    //           ...options,
    //           useTabs: false,
    //           semi: true,
    //           trailingComma: 'none',
    //           arrowParens: 'always',
    //           endOfLine: 'lf',
    //         })

    //         const ast = await prettierParsers.babel.parse(text, options)

    //         const result = await babel.transformFromAstAsync(ast, text, {
    //           ast: true,
    //           cloneInputAst: false,
    //           plugins: [
    //             '@babel/plugin-transform-destructuring',
    //             '@babel/plugin-transform-shorthand-properties',
    //             // '@babel/plugin-transform-optional-chaining', // broke
    //             '@babel/plugin-transform-optional-catch-binding',
    //             '@babel/plugin-transform-numeric-separator', // js only
    //             '@babel/plugin-transform-member-expression-literals',
    //             '@babel/plugin-transform-literals',
    //             // 'babel-plugin-transform-remove-undefined',
    //             ['@babel/plugin-transform-for-of', { assumeArray: true }],
    //             // '@babel/plugin-transform-strict-mode',
    //             {
    //               name: "transform-strict-mode",
    //               visitor: {
    //                 Program(path) {
    //                   for (const directive of path.node.directives) {
    //                     if (directive.value.value === 'use strict') return
    //                   }

    //                   // path.unshiftContainer("directives", babel.types.directive(babel.types.directiveLiteral("use strict")));
    //                   // https://github.com/prettier/prettier/blob/a4a1e8aa5139b1a525095cc03e820e0f453b1223/src/language-js/print/literal.js#L26
    //                   // https://github.com/babel/babel/blob/6378bc0815afb413e7a4d97e07bfc6d7378664fe/packages/babel-generator/src/generators/base.ts#L61
    //                   // https://github.com/babel/babel/blob/main/packages/babel-generator/src/printer.ts#L886
    //                   // https://github.com/babel/babel/blob/6378bc0815afb413e7a4d97e07bfc6d7378664fe/packages/babel-types/src/builders/generated/lowercase.ts#L115

    //                   path.unshiftContainer("directives", babel.types.directive({
    //                     ...babel.types.directiveLiteral('use strict'),
    //                     extra: {
    //                       raw: '"use strict"'
    //                     }
    //                   }))
    //                 }
    //               }
    //             },
    //             {
    //               visitor: {
    //                 ThrowStatement(path) {
    //                   // `throw ...` => `die(...)`
    //                   path.replaceWith(babel.types.callExpression(babel.types.identifier("die"), [path.node.argument]))
    //                 },
    //               },
    //             },
    //             // '@babel/plugin-transform-template-literals',
    //             // https://babeljs.io/docs/babel-plugin-transform-block-scoped-functions
    //             // '@babel/plugin-transform-block-scoped-functions', // ?
    //             // https://github.com/babel/babel/blob/main/packages/babel-plugin-transform-computed-properties/src/index.ts
    //             // '@babel/plugin-transform-computed-properties', // ?
    //             // '@babel/plugin-transform-reserved-words', // ?
    //             // '@babel/plugin-transform-regexp-modifiers', // ?
    //           ]
    //         })

    //         return result?.ast
    //       }
    //     }
    //   },
    // }
  ],
}

const optionsSh: ShOptions = {}

export default {
  ...options,
  ...optionsSh,
}
