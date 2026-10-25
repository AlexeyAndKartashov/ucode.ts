import type { HasRequiredKeys, OmitUnion, Pretty, TUnknownObject } from '@ucode-ts/types'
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
        path?: IssuePath | null
      }
    & (ZoudIssueData[K] extends null ? unknown : ZoudIssueData[K])
  >
}

// type IssuePath = Array<string | number>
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
  ...rest: (
    HasRequiredKeys<IssueOptions<C>> extends true
      ? [data: IssueOptions<C>]
      : [data?: IssueOptions<C> | null | undefined]
  )
): Readonly<Issue & { code: C }>
export function createIssue(code: Issue['code'], data?: OmitUnion<Issue, 'code'> | null | undefined): Issue {
  const {
    // @ts-expect-error
    code: _code,
    path,
    ...rest
  } = data ?? {}
  return (data ? { code, path, ...rest } : { code }) as Issue
}

export function concatIssuePaths(parentPath: IssuePath, childPath: Issue['path']): IssuePath {
  if (childPath && length(childPath)) {
    push(parentPath, ...childPath)
  }
  return parentPath
}
