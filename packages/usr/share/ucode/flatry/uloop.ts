import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'uloop'

declare global {
  interface IUloopReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryUloopReturnType<RetVal> = [isError: true, result: string] | [isError: false, result: RetVal]

export function flatryUloop<RetVal>(cb: () => RetVal): TFlatryUloopReturnType<RetVal> {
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
