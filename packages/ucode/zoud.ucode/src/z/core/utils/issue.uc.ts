/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import type { OmitUnion, Pretty, TUnknownObject } from 'loudash.ucode/types'
import type { ZoudIssues } from 'zoud.ucode'

declare module 'zoud.ucode' {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ZoudIssues {}
}

export type Issue = IssueByCode[keyof IssueByCode]

// prettier-ignore
type IssueByCode = {
  [K in keyof ZoudIssues]: Pretty<
    & {
        code: K
        input: unknown
        path?: IssuePath | null
      }
    & (ZoudIssues[K] extends null ? unknown : ZoudIssues[K])
  >
}

type IssuePath = Array<PropertyKey>

export type ZoudIssueData<C extends Issue['code']> = OmitUnion<Issue & { code: C }, 'code'>

// @ts-expect-error test unused
type _IssueDataTest =
  // prettier-ignore
  IssueDataSchema<ZoudIssues>
type IssueDataSchema<T extends { [K in keyof T]: TUnknownObject | null }> = T

// prettier-ignore
export function createIssue<const C extends Issue['code']>(
  code: C,
  opts: ZoudIssueData<C>
): Readonly<Issue & { code: C }>
export function createIssue(code: Issue['code'], opts: OmitUnion<Issue, 'code'>): Issue {
  return { code, ...opts } as Issue
}

export function prefixIssuesPath(prefix: IssuePath, ...issues: Issue[]): Issue[] {
  for (const issue of issues) {
    issue.path = [...prefix, ...(issue.path ?? [])]
  }
  return issues
}
