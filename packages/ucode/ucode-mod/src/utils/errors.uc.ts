import type { Maybe } from '@aak-core/types'
import { Error } from 'ucode-lib'
import { isNullable } from 'ucode-loudash'

type TErrorAsNumeric = boolean | null | undefined

export function clearErrors(errorFn: (numeric?: TErrorAsNumeric) => string | number | null) {
  // eslint-disable-next-line no-empty
  while (errorFn()) {}
}
export function createError(err: unknown, numeric?: Maybe<undefined | boolean>): Maybe<Error> {
  if (isNullable(err)) return null

  const msg = numeric ? null : err
  const code = numeric ? (err as number) : null

  return Error(msg, { code })
}
