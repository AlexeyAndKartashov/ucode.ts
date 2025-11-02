import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'ubus'
import type { Maybe } from 'ucode-tsutils'

declare global {
  interface IUbusReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryUbusReturnType<ErrorType extends string | number, RetVal> =
  | [isError: true, result: ErrorType]
  | [isError: false, result: RetVal]

export function flatryUbus<RetVal>(cb: () => RetVal): TFlatryUbusReturnType<string, RetVal>
export function flatryUbus<RetVal>(cb: () => RetVal, numeric?: Maybe<undefined>): TFlatryUbusReturnType<string, RetVal>
export function flatryUbus<RetVal>(cb: () => RetVal, numeric: false): TFlatryUbusReturnType<string, RetVal>
export function flatryUbus<RetVal>(cb: () => RetVal, numeric: true): TFlatryUbusReturnType<number, RetVal>
export function flatryUbus<RetVal>(cb: () => RetVal, numeric?: Maybe<boolean | undefined>): TFlatryUbusReturnType<string | number, RetVal>

export function flatryUbus<RetVal>(cb: () => RetVal, numeric?: Maybe<boolean | undefined>): TFlatryUbusReturnType<string | number, RetVal> {
  // clear previous errors
  while (!!error()) {}

  try {
    const res = cb()
    const message = error(numeric ?? false)

    return isNonNullable(message) ? [true, message] : [false, res]
  } catch (err) {
    const message = error(numeric ?? false)

    if (isNonNullable(message)) {
      return [true, message]
    }

    die(Error(err))
  }
}
