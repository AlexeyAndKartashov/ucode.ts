/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export type TFunction = (...args: any[]) => any

export type IsFunction<T> = T extends TFunction ? true : false

export type GuardedType<T, Def = never> = T extends (arg: any, ...rest: any[]) => arg is infer U ? U : Def

export type ParametersTail<F> = F extends (arg0: any, ...rest: infer R) => any ? R : never
