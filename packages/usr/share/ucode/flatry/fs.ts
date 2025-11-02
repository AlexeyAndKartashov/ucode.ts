import { Error } from 'fixerr'
import { isNonNullable } from 'loudash'
import { error } from 'fs'

declare global {
  interface IFsReturnTypesForFlatry {
    qweqwe: true
  }
}

type TFlatryFsReturnType<RetVal> = [isError: true, result: string] | [isError: false, result: RetVal]

export function flatryFs<RetVal>(cb: () => RetVal): TFlatryFsReturnType<RetVal> {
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
