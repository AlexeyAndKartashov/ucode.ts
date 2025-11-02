import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'socket'
import type { Maybe } from 'ucode-tsutils'

declare global {
  interface ISocketReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatrySocketReturnType<ErrorType extends string | number, RetVal> =
  | [isError: true, result: ErrorType]
  | [isError: false, result: RetVal]

export function flatrySocket<RetVal>(cb: () => RetVal): TFlatrySocketReturnType<string, RetVal>
export function flatrySocket<RetVal>(cb: () => RetVal, numeric?: Maybe<undefined>): TFlatrySocketReturnType<string, RetVal>
export function flatrySocket<RetVal>(cb: () => RetVal, numeric: false): TFlatrySocketReturnType<string, RetVal>
export function flatrySocket<RetVal>(cb: () => RetVal, numeric: true): TFlatrySocketReturnType<number, RetVal>
export function flatrySocket<RetVal>(
  cb: () => RetVal,
  numeric?: Maybe<boolean | undefined>,
): TFlatrySocketReturnType<string | number, RetVal>

export function flatrySocket<RetVal>(
  cb: () => RetVal,
  numeric?: Maybe<boolean | undefined>,
): TFlatrySocketReturnType<string | number, RetVal> {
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
