import type { OmitUnion, Pretty, TUnknownObject } from '@ucode-ts/types'
import type { ZoudIssueData } from 'zoud.uc'

declare module 'zoud.uc' {
  interface ZoudIssueData {}
}

export type Issue = IssueByCode[keyof IssueByCode]

// prettier-ignore
type IssueByCode = {
  [K in keyof ZoudIssueData]: Pretty<
    & {
        code: K
        input: unknown
        path?: IssuePath | null
      }
    & (ZoudIssueData[K] extends null ? unknown : ZoudIssueData[K])
  >
}

type IssuePath = Array<PropertyKey>

type IssueOptions<C extends Issue['code']> = OmitUnion<Issue & { code: C }, 'code'>

// @ts-expect-error
type _IssueDataTest =
  // prettier-ignore
  IssueDataSchema<ZoudIssueData>
type IssueDataSchema<T extends { [K in keyof T]: TUnknownObject | null }> = T

// prettier-ignore
export function createIssue<const C extends Issue['code']>(
  code: C,
  opts: IssueOptions<C>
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
