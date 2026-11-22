/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { JS2UC_IGNORE_COMMENT, /* isUcodeNode, */ JS2UC_IGNORE_COMMENT_RE } from '@ucode-ts/js2uc'

// import { snakeCase } from 'es-toolkit'

// export const JS2UC_IGNORE_LABEL: string = snakeCase(JS2UC_IGNORE_COMMENT)

// export const babelPluginTransformJs2UcIgnoreCommentsToLabels: ReturnType<typeof declare> = declare((api) => {
//   api.assertVersion(7)

//   const commentsKeys = ['leadingComments', 'innerComments', 'trailingComments'] as const satisfies (keyof t.Node)[]

//   function prepareNodeComments(node: t.Node): boolean {
//     let hasIgnored = false
//     for (const commentsKey of commentsKeys) {
//       const comments = node[commentsKey]
//       if (!comments?.length) continue

//       const commentsWithoutIgnored = comments.filter((comment) => comment.value.trim() !== JS2UC_IGNORE_COMMENT)
//       if (commentsWithoutIgnored.length !== comments.length) {
//         hasIgnored = true
//         node[commentsKey] = commentsWithoutIgnored
//       }
//     }

//     return hasIgnored
//   }

//   return {
//     name: 'transform-js2uc-ignore-comments-to-labels',
//     visitor: {
//       // For
//       Statement: {
//         exit(path) {
//           let hasIgnored = false

//           if (path.isDeclaration()) {
//             if (!isUcodeNode(path)) return
//             switch (
//               path.type
//               // case 'ExportNamedDeclaration':
//               // case 'ExportDefaultDeclaration': {

//               // }
//               // case '':
//             ) {
//             }
//             // console.log(path.type)
//             return
//           }

//           path.traverse({
//             exit(p) {
//               if (prepareNodeComments(p.node)) {
//                 hasIgnored = true
//               }
//             },
//           })

//           if (prepareNodeComments(path.node) || hasIgnored) {
//             path.replaceWith(t.labeledStatement(t.identifier(JS2UC_IGNORE_LABEL), t.cloneNode(path.node, true, true)))
//           }
//         },
//       },
//     },
//   }
// })

// export const babelPluginTransformJs2UcIgnoreLabelsToComments: ReturnType<typeof declare> = declare((api) => {
//   api.assertVersion(7)

//   return {
//     name: 'transform-js2uc-ignore-labels-to-comments',
//     visitor: {
//       LabeledStatement: {
//         exit(path) {
//           if (path.node.label.name === JS2UC_IGNORE_LABEL) {
//             const newNode = t.cloneNode(path.node.body, true, true)
//             t.addComment(newNode, 'leading', JS2UC_IGNORE_COMMENT, true)
//             path.replaceWith(newNode)
//           }
//         },
//       },
//     },
//   }
// })

// const js2ucIgnoreCommentLineRe = new RegExp(String.raw`//\s*?${JS2UC_IGNORE_COMMENT}\s*?`, 'gm')
// const js2ucIgnoreCommentBlockRe = new RegExp(String.raw`^(\s*)//\s*?${JS2UC_IGNORE_COMMENT}\s*?`, 'gm')

export function js2UcIgnoreToCommentsBlocks<T extends string | null>(code: T): T extends null ? null : string
export function js2UcIgnoreToCommentsBlocks(code: string | null): string | null {
  return code?.replaceAll(JS2UC_IGNORE_COMMENT_RE, `/**\n* ${JS2UC_IGNORE_COMMENT}\n*/`) ?? null
}

// export function js2UcIgnoreToCommentsLines<T extends string | null>(code: T): T extends null ? null : string
// export function js2UcIgnoreToCommentsLines(code: string | null): string | null {
//   return code?.replaceAll(js2ucIgnoreLabelRe, `\$1// ${JS2UC_IGNORE_COMMENT}\n`) ?? null
// }

// const js2ucIgnoreCommentRe = new RegExp(String.raw`^(\s*)//\s*?${JS2UC_IGNORE_COMMENT}\s*?`, 'gm')

// export function js2UcIgnoreCommentsToLabels<T extends string | null>(code: T): T extends null ? null : string
// export function js2UcIgnoreCommentsToLabels(code: string | null): string | null {
//   return code?.replaceAll(js2ucIgnoreCommentRe, `\$1${JS2UC_IGNORE_LABEL}:`) ?? null
// }

// const js2ucIgnoreLabelRe = new RegExp(String.raw`(\s*)${JS2UC_IGNORE_LABEL}:\s*?`, 'g')

// export function js2UcIgnoreLabelsToComments<T extends string | null>(code: T): T extends null ? null : string
// export function js2UcIgnoreLabelsToComments(code: string | null): string | null {
//   return code?.replaceAll(js2ucIgnoreLabelRe, `\$1// ${JS2UC_IGNORE_COMMENT}\n`) ?? null
// }
