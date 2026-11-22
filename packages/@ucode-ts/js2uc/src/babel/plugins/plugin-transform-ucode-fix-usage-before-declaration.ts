/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNullable } from '@aak-core/_'
import { type NodePath, types as t } from '@babel/core'
import { declare } from '@babel/helper-plugin-utils'
import { ucodePlugin, ucodePluginVisitors } from './utils/ucodePlugin.ts'

type Scope = NodePath['scope']
type Binding = NonNullable<ReturnType<Scope['getBinding']>>

export const pluginTransformUcodeFixUsageBeforeDeclaration: ReturnType<typeof declare> = declare((api) => {
  api.assertVersion(7)

  return ucodePlugin({
    name: 'transform-ucode-fix-usage-before-declaration',
    visitor: {
      Program: {
        exit(programPath) {
          let wasChanged

          do {
            wasChanged = false
            programPath.scope.crawl()

            programPath.traverse(
              ucodePluginVisitors({
                VariableDeclaration(path) {
                  if (path.parentPath.isFor()) return

                  const declChangesIdx: number[] = []

                  const declScopePath = path.find((p) => p.isBlockStatement() || p.isProgram()) as NodePath<t.BlockStatement | t.Program>

                  let idx = -1
                  for (const decl of path.get('declarations')) {
                    idx++

                    const { start } = decl.node
                    if (!start) continue

                    switch (decl.node.id.type) {
                      case 'Identifier': {
                        const binding = decl.scope.getBinding(decl.node.id.name)
                        if (!binding) continue

                        const earlyRefs: NodePath[] = []
                        let hasRefsWithUndefLoc = false

                        for (const ref of binding.referencePaths) {
                          if (isNullable(ref.node.start) || ref.node.start < start) {
                            hasRefsWithUndefLoc ||= isNullable(ref.node.start)
                            earlyRefs.push(ref)
                            declChangesIdx.push(idx)
                            // declScopePath.unshiftContainer(
                            //   'body',
                            //   t.variableDeclaration('let', [t.variableDeclarator(t.identifier(decl.node.id.name))]),
                            // )

                            break
                          }
                        }

                        if (hasRefsWithUndefLoc || earlyRefs.length) {
                          const declNode = t.variableDeclaration('let', [t.variableDeclarator(t.identifier(decl.node.id.name))])

                          if (hasRefsWithUndefLoc) {
                            declScopePath.unshiftContainer('body', declNode)
                          } else {
                            const firstEarlyRef = earlyRefs.reduce(
                              (res, p) => {
                                return !res || (p.node.start ?? Infinity) < (res.node.start ?? Infinity) ? p : res
                              },
                              null as NodePath | null,
                            )

                            const stmt = firstEarlyRef?.find((p) => p.isStatement() && p.scope === declScopePath.scope)
                            if (stmt?.isStatement() && !Array.isArray(stmt.get('body'))) {
                              stmt.insertBefore(declNode)
                            } else {
                              declScopePath.unshiftContainer('body', declNode)
                            }
                          }
                        }

                        break
                      }
                    }
                  }

                  if (declChangesIdx.length) {
                    const { declarations } = path.node
                    const newNodes: Array<t.VariableDeclaration | t.ExpressionStatement> = []

                    let start = 0
                    do {
                      const idx = declChangesIdx.shift() ?? declarations.length

                      const decls = declarations.slice(start, idx).map((n) => t.cloneNode(n, true, true))
                      if (decls.length) {
                        newNodes.push(t.variableDeclaration(path.node.kind, decls))
                      }

                      const decl = declarations[idx]

                      if (decl && decl.init && t.isIdentifier(decl.id)) {
                        newNodes.push(
                          t.expressionStatement(
                            t.assignmentExpression('=', t.cloneNode(decl.id, true, true), t.cloneNode(decl.init, true, true)),
                          ),
                        )
                      }

                      start = idx + 1
                    } while (start < declarations.length)

                    path.replaceWithMultiple(newNodes)
                    wasChanged = true
                    // path.scope.crawl()
                  }
                },

                FunctionDeclaration(path) {
                  const { start } = path.node

                  if (!path.node.id || !start) return

                  const binding = path.scope.getBinding(path.node.id.name)
                  if (!binding) return

                  const declScopePath = path.find((p) => p.isBlockStatement() || p.isProgram()) as NodePath<t.BlockStatement | t.Program>

                  const earlyRefs: NodePath[] = []

                  for (const ref of binding.referencePaths) {
                    /* if (isNullable(ref.node.start)) {
                      const refParent = ref.findParent((p) => !p.isProgram() && !isNullable(p.node.start))
                      refParent && earlyRefs.push(ref)
                    } else */
                    if (ref.node.start && ref.node.start < start) {
                      earlyRefs.push(ref)
                    }
                  }

                  if (!earlyRefs.length) return

                  // const earlyRefInDeclScope = earlyRefs.reduce(
                  //   (res, ref) => {
                  //     // prettier-ignore
                  //     return ref.scope === declScopePath.scope && (!res || (ref.node.start ?? Infinity) < (res.node.start ?? Infinity))
                  //     ? ref
                  //     : res
                  //   },
                  //   null as NodePath | null,
                  // )

                  const innerReferencedIdBindingsFromDeclarationScope: Binding[] = []

                  path.traverse(
                    ucodePluginVisitors({
                      ReferencedIdentifier(idPath) {
                        const binding = path.scope.getBinding(idPath.node.name)
                        // // is declared inside function, skip
                        // if (path.scope === binding?.scope) return

                        if (declScopePath.scope === binding?.scope) {
                          innerReferencedIdBindingsFromDeclarationScope.push(binding)
                        }
                      },
                    }),
                  )

                  if (!innerReferencedIdBindingsFromDeclarationScope.length) {
                    declScopePath.unshiftContainer('body', t.cloneNode(path.node, true, true))
                    path.remove()
                    wasChanged = true
                    // declScopePath.scope.crawl()
                  } else if (
                    innerReferencedIdBindingsFromDeclarationScope.every((binding) => {
                      const start = binding.path.node.start ?? Infinity
                      return earlyRefs.every((ref) => start < (ref.node.start ?? Infinity))
                    })
                  ) {
                    const lastEarlyReferencedIdDecl = innerReferencedIdBindingsFromDeclarationScope.reduce(
                      (res, binding) => {
                        return !res || (binding.path.node.start ?? Infinity) > (res.node.start ?? Infinity) ? binding.path : res
                      },
                      null as NodePath | null,
                    )

                    const stmt = lastEarlyReferencedIdDecl?.find((p) => p.isStatement())
                    if (!stmt?.isStatement()) return

                    stmt.insertAfter(t.cloneNode(path.node, true, true))
                    path.remove()
                    wasChanged = true
                    // declScopePath.scope.crawl()
                  } else {
                    // console.warn(path.buildCodeFrameError(`Unsafe hoisting (ucode doesn't support function hoisting)`).message)
                    // // } else if (!earlyRefInDeclScope) {
                    // declScopePath.unshiftContainer('body', t.variableDeclaration('let', [t.variableDeclarator(t.identifier(path.node.id.name))]))
                    // path.replaceWith(
                    //   t.assignmentExpression(
                    //     '=',
                    //     t.cloneNode(path.node.id, true, true),
                    //     t.functionExpression(
                    //       null, // anonymous, ucode doesn't support named function assignment
                    //       (path.node.params ?? []).map((param) => t.cloneNode(param, true, true)),
                    //       t.cloneNode(path.node.body, true, true),
                    //     ),
                    //   ),
                    // )
                    // declScopePath.scope.crawl()
                    // // } else {
                    // //   throw path.buildCodeFrameError(`Ucode doesn't support function hoisting. Move function declaration before it reference`)
                  }

                  //  declScopePath.scope.crawl()
                },
              }),
            )
          } while (wasChanged)
        },
      },
    },
  })
})
