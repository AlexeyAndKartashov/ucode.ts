import type { Issue } from './issue.uc.ts'

export type ValidationError = Issue[]

export type ParseResult<D = unknown, E extends ValidationError = ValidationError> = ParseResultSuccess<D> | ParseResultError<E>

export type ParseResultSuccess<D> = {
  success: true
  data: D
}

export type ParseResultError<E extends ValidationError> = {
  success: false
  issues: E
}

declare const _brand: unique symbol
export type ZoudBrand<T extends PropertyKey = PropertyKey> = {
  [_brand]: {
    [k in T]: true
  }
}
