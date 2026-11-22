/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import template from '@babel/template'
import { injectGlobalHelper } from './utils/globalHelpers.ts'
import { ucodePlugin } from './utils/ucodePlugin.ts'

export const pluginTransformUcodeFixInOperator: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'plugin-transform-ucode-fix-in-operator',
    visitor: {
      ForInStatement: {
        exit(path) {
          const identifier = path.scope.generateUidIdentifierBasedOnNode(path.node.right)

          path
            .replaceWithMultiple([
              t.variableDeclaration('let', [t.variableDeclarator(identifier, t.cloneNode(path.node.right, true, true))]),
              t.whileStatement(
                identifier,
                t.blockStatement([
                  t.addComment(
                    t.forInStatement(t.cloneNode(path.node.left, true, true), identifier, t.cloneNode(path.node.body, true, true)),
                    'leading',
                    ' js2uc-ignore ',
                    false,
                  ),
                  t.expressionStatement(t.assignmentExpression('=', identifier, t.callExpression(t.identifier('proto'), [identifier]))),
                ]),
              ),
            ])
            .forEach((inserted) => inserted.skip())
        },
      },

      BinaryExpression: {
        exit(path, state) {
          if (path.node.operator !== 'in' || !t.isExpression(path.node.left)) return

          const helperId = injectGlobalHelper(path, state, 'in', (id) => buildExistsInHelper({ NAME: id }))

          path
            .replaceWith(t.callExpression(helperId, [t.cloneNode(path.node.left, true, true), t.cloneNode(path.node.right, true, true)]))
            .forEach((inserted) => inserted.skip())
        },
      },
    },
  })
})

const buildExistsInHelper = template.statement(
  `
function %%NAME%%(k, o) {
  let _o = o
  while (_o) {
    /* js2uc-ignore */
    if (k in _o) return true
    _o = proto(_o)
  }
  return false
}
`.trim(),
  { preserveComments: true },
)
