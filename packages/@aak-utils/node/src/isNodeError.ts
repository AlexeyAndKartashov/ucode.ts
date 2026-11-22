/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

// https://dev.to/jdbar/the-problem-with-handling-node-js-errors-in-typescript-and-the-workaround-m64
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function isNodeError<T extends new (...args: any) => Error = ErrorConstructor>(
  value: Error | unknown,
  errorClass?: T,
): value is InstanceType<T> & NodeJS.ErrnoException {
  return value instanceof (errorClass || Error)
}
