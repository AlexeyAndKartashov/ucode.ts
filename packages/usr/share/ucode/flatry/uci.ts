import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'uci'

declare global {
  interface IUciReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryUciReturnType<RetVal> = [isError: true, result: string] | [isError: false, result: RetVal]

export function flatryUci<RetVal>(cb: () => RetVal): TFlatryUciReturnType<RetVal> {
  // clear previous errors
  while (!!error()) {}

  try {
    const res = cb()
    const message = error()

    return isNonNullable(message) ? [true, message] : [false, res]
  } catch (err) {
    const message = error()

    if (isNonNullable(message)) {
      return [true, message]
    }

    die(Error(err))
  }
}
