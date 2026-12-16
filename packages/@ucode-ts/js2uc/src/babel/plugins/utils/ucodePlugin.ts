/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
/* eslint-disable @typescript-eslint/no-explicit-any */
import type { NodePath, PluginObj, PluginPass } from '@babel/core'

export function ucodePlugin<State = unknown>(obj: PluginObj<State & PluginPass>): PluginObj<PluginPass> {
  return {
    ...obj,
    visitor: ucodePluginVisitors(obj.visitor as PluginObj<PluginPass>['visitor']),
  } as PluginObj<PluginPass>
}

type TraverseOptions = Parameters<NodePath['traverse']>[0]

export const JS2UC_IGNORE_COMMENT = 'js2uc-ignore'

export function ucodePluginVisitors<T extends TraverseOptions>(visitors: T): T
export function ucodePluginVisitors<T extends PluginObj<PluginPass>['visitor']>(visitors: T): T
export function ucodePluginVisitors<T extends PluginObj<PluginPass>['visitor']>(visitors: T): T {
  const wrappedVisitor: any = {}

  for (const key in visitors) {
    const visitorValue = visitors[key] as any

    if (typeof visitorValue === 'function') {
      wrappedVisitor[key] = function (path: NodePath, state: any) {
        if (isIgnored(path)) return
        visitorValue.call(this, path, state)
      }
    } else if (typeof visitorValue === 'object' && visitorValue !== null) {
      wrappedVisitor[key] = {}
      if (typeof visitorValue.enter === 'function') {
        wrappedVisitor[key].enter = function (path: NodePath, state: any) {
          if (isIgnored(path)) return
          visitorValue.enter.call(this, path, state)
        }
      }
      if (typeof visitorValue.exit === 'function') {
        wrappedVisitor[key].exit = function (path: NodePath, state: any) {
          if (isIgnored(path)) return
          visitorValue.exit.call(this, path, state)
        }
      }
    }
  }

  return wrappedVisitor
}

// const smartCommentPrefixRe = /^[!*]?\s*/
const ignoreCommentMatchRe = /[\s*]*(js2uc-ignore)[\s*]*/

export function isIgnored(path: NodePath): boolean {
  return !!path.find((p) => {
    const comments = p.node?.leadingComments ?? []
    return comments.some((comment) => {
      return comment.value.match(ignoreCommentMatchRe)?.[1] === JS2UC_IGNORE_COMMENT
      // const text = comment.value.replace(smartCommentPrefixRe, '').trim()
      // return text === JS2UC_IGNORE_COMMENT
    })
  })
}

export const JS2UC_IGNORE_COMMENT_RE = new RegExp(String.raw`(?://\s*js2uc-ignore|/\*[\s*]*js2uc-ignore[\s*]*\*/)\s*`, 'gm')

export function stripJs2UcIgnoreComments<T extends string | null>(code: T): T extends null ? null : string
export function stripJs2UcIgnoreComments(code: string | null): string | null {
  return code?.replaceAll(JS2UC_IGNORE_COMMENT_RE, '') ?? null
}
