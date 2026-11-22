/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

type NameWithoutMap<T extends string> = T extends `${infer R}.map` ? NameWithoutMap<R> : T

export function stripMapExtension<const T extends string>(fileName: T): NameWithoutMap<T> {
  let result: string = fileName

  while (result.endsWith('.map')) {
    result = result.slice(0, -4)
  }

  return result as NameWithoutMap<T>
}

export function getMapFilename<const T extends string>(fileName: T): `${NameWithoutMap<T>}.map` {
  return `${stripMapExtension(fileName)}.map`
}
