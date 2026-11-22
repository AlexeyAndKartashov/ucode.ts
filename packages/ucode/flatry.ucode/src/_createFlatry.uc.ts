/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isNonNullable } from 'loudash.ucode'
import { Error } from 'system.ucode'

export function createFlatry<
  ErrFn extends (numeric?: TErrorAsNumeric) => string | number | null,
  ErrFnArg extends ErrFn extends (arg: infer A) => unknown ? A : never,
  WithErrAsNum extends [ErrFnArg] extends [TErrorAsNumeric] ? true : false,
>(error: ErrFn): FlatryFn<WithErrAsNum> {
  return function flatry<const ReturnType, const ErrAsNum extends TErrorAsNumeric>(
    cb: () => ReturnType,
    // prettier-ignore
    ...rest: [WithErrAsNum] extends [true]
      ? [numeric?: ErrAsNum]
      : []
  ): FlatryReturnTypeByNumeric<ReturnType, ErrAsNum> {
    const [numeric] = rest

    // clear previous errors
    // eslint-disable-next-line no-empty
    while (error()) {}

    try {
      const res = cb()
      const errMsg = error(numeric ?? false)

      const result = isNonNullable(errMsg) ? [true, errMsg] : [false, res]
      return result as FlatryReturnTypeByNumeric<ReturnType, ErrAsNum>
    } catch (err) {
      const errMsg = error(numeric ?? false)

      if (isNonNullable(errMsg)) {
        const result = [true, errMsg]
        return result as FlatryReturnTypeByNumeric<ReturnType, ErrAsNum>
      }

      die(Error(err))
    }
  }
}

type FlatryFn<WithErrAsNum extends boolean> = <const ReturnType, const ErrAsNum extends TErrorAsNumeric>(
  cb: () => ReturnType,
  // prettier-ignore
  ...rest: [WithErrAsNum] extends [true]
    ? [numeric?: ErrAsNum]
    : []
) => FlatryReturnTypeByNumeric<ReturnType, ErrAsNum>

// prettier-ignore
type FlatryReturnTypeByNumeric<ReturnType, ErrAsNum extends TErrorAsNumeric> =
  [ErrAsNum] extends [true]
    ? FlatryReturnType<number, ReturnType>
    : [ErrAsNum] extends [false]
      ? FlatryReturnType<string, ReturnType>
      : [ErrAsNum] extends [boolean]
        ? FlatryReturnType<number | string, ReturnType>
        : FlatryReturnType<string, ReturnType>

type FlatryReturnType<ErrType, ReturnType> = [isError: true, error: ErrType] | [isError: false, result: ReturnType]

type TErrorAsNumeric = boolean | null | undefined
