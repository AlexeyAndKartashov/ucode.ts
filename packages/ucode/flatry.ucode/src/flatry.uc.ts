/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { Error } from 'system.ucode'

export type Result<V = null, E extends Error = Error> = ResultOk<V> | ResultFail<E>
export type ResultOk<V = null> = [error: null, result: V]
export type ResultFail<E extends Error = Error> = [error: E, result: null]

export function ok<V = null>(result?: V): ResultOk<V> {
  return [null, result as V]
}

export function fail(err?: unknown): ResultFail<Error> {
  return [Error(err), null]
}

export function flatry<R>(cb: () => R): Result<R> {
  try {
    return [null, cb()]
  } catch (err) {
    return [Error(err), null]
  }
}
