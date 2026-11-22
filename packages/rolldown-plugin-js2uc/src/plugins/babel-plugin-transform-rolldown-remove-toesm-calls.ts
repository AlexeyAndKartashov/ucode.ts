/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'

/**
 * With `output.format === 'cjs'` and namespace imports `import * as module from 'module'`
 * code will be transformed by rolldown to:
 * ```
 * const __create = Object.create;
 * const __defProp = Object.defineProperty;
 * const __getOwnPropDesc = Object.getOwnPropertyDescriptor;
 * const __getOwnPropNames = Object.getOwnPropertyNames;
 * const __getProtoOf = Object.getPrototypeOf;
 * const __hasOwnProp = Object.prototype.hasOwnProperty;
 * const __copyProps = // ...
 * const __toESM = // ...
 * let module = require('module');
 * module = __toESM('module');
 * ```
 *
 * Those generated runtime helpers doesn't work in ucode environment.
 * But `import * as module from 'module'` and `let module = require('module')` works correctly.
 *
 * That's why it's enough to delete all `module = __toESM('module')` - rolldown minification (including `dce-only`)
 * will remove all of this helpers (because they will cease to be used)
 */
export const babelPluginTransformRolldownRemoveToEsmCalls: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  const TO_ESM_TOKEN = '__toESM'

  return {
    name: 'transform-rolldown-remove-toesm-calls',
    visitor: {
      // remove `module = __toESM(module)`
      AssignmentExpression(path) {
        const { left, right } = path.node

        if (t.isCallExpression(right) && t.isIdentifier(right.callee, { name: TO_ESM_TOKEN })) {
          const firstArg = right.arguments[0]

          if (t.isIdentifier(left) && t.isIdentifier(firstArg) && left.name === firstArg.name) {
            path.remove()
          } else if (firstArg) {
            path.get('right').replaceWith(firstArg)
          }
        }
      },

      // `module = __toESM(require('module'))` -> `module = require('module')`
      VariableDeclarator(path) {
        const { init } = path.node

        if (t.isCallExpression(init) && t.isIdentifier(init.callee, { name: TO_ESM_TOKEN })) {
          const firstArg = init.arguments[0]
          firstArg && path.get('init').replaceWith(firstArg)
        }
      },
    },
  }
})
