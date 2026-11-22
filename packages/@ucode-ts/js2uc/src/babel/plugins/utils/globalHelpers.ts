/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { NodePath, types as t } from '@babel/core'

const sym = Symbol.for('generatedIdentifiers')

type HelperIdByName = Map<string, t.Identifier>

export function getGlobalHelperId<S extends object>(name: string, state: S): t.Identifier | null {
  return ((state as any)[sym] as HelperIdByName)?.get(name) ?? null
}

export function injectGlobalHelper<S extends object, I extends t.Identifier>(
  path: NodePath,
  state: S,
  name: string,
  buildHelperNode: (uid: I) => t.Statement,
): I {
  const programPath = path.scope.getProgramParent().path as NodePath<t.Program>
  const ids = ((state as any)[sym] as HelperIdByName) ?? new Map()

  ;(state as any)[sym] = ids

  let helperId = ids.get(name)
  if (!helperId) {
    helperId = programPath.scope.generateUidIdentifier(name)
    ids.set(name, helperId)

    const helperNode = buildHelperNode(helperId as I)
    const [inserted] = programPath.unshiftContainer('body', helperNode)

    programPath.scope.registerDeclaration(inserted)
    inserted.skip()

    // const childScope = inserted.isFunction() ? inserted.get('body').scope : null
    // if (childScope && childScope !== programPath.scope) {
    //   childScope.crawl()
    // } else {
    //   programPath.scope.registerDeclaration(inserted)
    // }
  }

  return helperId as I
}
