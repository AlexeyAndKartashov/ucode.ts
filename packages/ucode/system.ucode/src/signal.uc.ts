/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { TSig, TSigCode, TSigName, TSignal, TSignalArg, TSignalCode, TSignalName } from '@types-owrt/owrt/types'
import type { Pretty, UnionToTuple } from 'loudash.ucode/types'
import { assertNever, findMap, isNullable, isNumber, isString, startsWith } from 'loudash.ucode'

export type { TSig, TSigCode, TSigName, TSignal, TSignalArg, TSignalCode, TSignalName } from '@types-owrt/owrt/types'

const SIGNALS: TSig = {
  INT: 2,
  ILL: 4,
  ABRT: 6,
  FPE: 8,
  SEGV: 11,
  TERM: 15,
  HUP: 1,
  QUIT: 3,
  TRAP: 5,
  KILL: 9,
  PIPE: 13,
  ALRM: 14,
  STKFLT: 16,
  PWR: 30,
  BUS: 7,
  SYS: 31,
  URG: 23,
  STOP: 19,
  TSTP: 20,
  CONT: 18,
  CHLD: 17,
  TTIN: 21,
  TTOU: 22,
  POLL: 29,
  XFSZ: 25,
  XCPU: 24,
  VTALRM: 26,
  PROF: 27,
  USR1: 10,
  USR2: 12,
}

const SigPrefix = 'SIG'
const SigPrefixLen = length(SigPrefix)

export function sig(s?: null | undefined): Readonly<TSig>
export function sig<const T extends TSignalArg>(
  s?: T,
): T extends TSignalName ? Pretty<TSignal & { name: NormalizeSigName<T> }>
: T extends TSignalCode ? Pretty<TSignal & { code: T }>
: T extends string | number ? TSignal | null
: null
export function sig(s?: TSignalArg | null | undefined): TSig | TSignal | null {
  const signals = { ...SIGNALS }

  switch (true) {
    case isNullable(s):
      return signals

    case isString(s): {
      let name = uc(s)

      if (startsWith(name, SigPrefix)) {
        name = substr(name, SigPrefixLen)
      }

      // prettier-ignore
      return name in signals
        ? { name, code: signals[name as TSigName] } as TSignal
        : null
    }

    case isNumber(s): {
      const name = findMap(keys(signals), (name) => (signals[name] === s ? name : null))
      // prettier-ignore
      return name
        ? { name, code: s } as TSignal
        : null
    }

    default:
      assertNever(s)
  }
}

type TSigNameTuple = UnionToTuple<TSigName>

export function sigName(s?: null | undefined): Readonly<TSigNameTuple>
export function sigName<const T extends TSignalArg>(
  s: T,
): T extends TSignalName ? (TSignal & { name: NormalizeSigName<T> })['name']
: T extends TSignalCode ? (TSignal & { code: T })['name']
: T extends string | number ? TSignal['name'] | null
: null
export function sigName(s?: TSignalArg | null | undefined): Readonly<TSigNameTuple> | TSignal['name'] | null {
  // prettier-ignore
  return isNullable(s)
    ? keys(sig()) as TSigNameTuple
    : sig(s)?.name ?? null
}

type TSigCodeTuple = UnionToTuple<TSigCode>

export function sigCode(s?: null | undefined): Readonly<TSigCodeTuple>
export function sigCode<const T extends TSignalArg>(
  s: T,
): T extends TSignalName ? (TSignal & { name: NormalizeSigName<T> })['code']
: T extends TSignalCode ? (TSignal & { code: T })['code']
: T extends string | number ? TSignal['code'] | null
: null
export function sigCode(s?: TSignalArg | null | undefined): Readonly<TSigCodeTuple> | TSignal['code'] | null {
  // prettier-ignore
  return isNullable(s)
    ? values(sig()) as TSigCodeTuple
    : sig(s)?.code ?? null
}

/**
 * Actions:
 * - `term` (termination) - the process immediately terminates;
 * - `core` (core dump) - same as `term` and the OS creates a core dump (memory dump) for debugging;
 * - `ign` (ignore) - the signal is completely ignored by the operating system, the process does not notice it;
 * - `stop` - process execution is suspended (it is frozen in memory but not terminated);
 * - `cont` (continue) - the process resumes execution if it was previously frozen by a `stop` signal.
 *
 * @see https://github.com/jow-/ucode/blob/73ffef75c653dc901c69678a27c67842d291e79e/platform.c#L21-L112
 * @see https://man7.org/linux/man-pages/man7/signal.7.html
 */
export const SIG: Readonly<TSig> = sig()

// prettier-ignore
type NormalizeSigName<S extends string> =
  S extends TSigName | Lowercase<TSigName>
    ? Uppercase<S>
    : S extends `${'SIG' | 'sig'}${infer N}`
      ? NormalizeSigName<N>
      : TSigName | null

// // prettier-ignore
// export type GetSigName<S extends string | number | null> =
//   S extends null ? null
//   : S extends string ? NormalizeSigName<S>
//   : S extends TSigCode ? { [K in TSigName]: TSig[K] extends S ? K : never }[TSigName]
//   : TSigName | null

// // prettier-ignore
// export type GetSigCode<S extends string | number | null> =
//   S extends null ? null
//   : S extends string
//     ? (
//       GetSigName<S> extends infer N
//         ? N extends TSigName
//           ? TSig[N]
//           : TSigCode | null
//         : never
//     )
//     : S extends TSigCode
//       ? S
//       : TSigCode | null
