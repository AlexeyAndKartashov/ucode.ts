import { Error } from 'ucode-lib-fixerr'

export type Result<R> = [isError: true, error: Error] | [isError: false, result: R]

export function flatry<R>(cb: () => R): Result<R> {
  try {
    return [false, cb()]
  } catch (err) {
    return [true, Error(err as Error)]
  }
}
