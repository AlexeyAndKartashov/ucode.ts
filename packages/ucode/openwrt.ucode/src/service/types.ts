/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { FilterObject, KeyofUnion, LiteralUnion, Maybe } from 'loudash.ucode/types'

export type TServiceMeta = {
  NAME: string
  rcLn: () => {
    glob: string
    target: string
    start: string | null
    stop: string | null
  }
}

export type ServiceCommand<A extends Args = Args, RetType = CommandReturnType> = (...args: A) => RetType

export type Args<A extends string | string[] = string[]> = [] | [...MakeArgs<A extends string ? [A] : A>, ...string[]]

type MakeArgs<T extends readonly string[]> = {
  [K in keyof T]: Arg<T[K]>
}

type Arg<L extends string> = string & { __label?: L }

type CommandExitCode = number & { __label?: 'exit code' }
export type CommandReturnType = void | CommandExitCode | boolean

export type HelpText = Maybe<LiteralUnion<'help text'>>

export type CommandsHelp<S extends object> = { [K in KeyofUnion<FilterObject<S, ServiceCommand>>]?: HelpText }
