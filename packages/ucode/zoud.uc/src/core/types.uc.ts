import type { Issue } from './issue.uc.ts'

export type ValidationError = Issue[]
// {
//   // path: ReadonlyArray<string | number> | null
//   // recieved: unknown
//   issues: Issue[]
// }

export type ParseResult<D = unknown, E extends ValidationError = ValidationError> = ParseResultSuccess<D> | ParseResultError<E>

export type ParseResultSuccess<D> = {
  success: true
  data: D
  // issues?: null | undefined
}

export type ParseResultError<E extends ValidationError> = {
  success: false
  // data?: null | undefined
  issues: Readonly<E>
}
