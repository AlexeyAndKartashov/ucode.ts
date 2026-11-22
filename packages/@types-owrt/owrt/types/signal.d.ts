/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { LiteralUnion } from '@aak-core/types'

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
export type TSig = {
  /** Interrupt from keyboard. Action - `term` */
  INT: 2
  /** Illegal Instruction. Action - `core` */
  ILL: 4
  /** Abort signal from [abort(3)](https://man7.org/linux/man-pages/man3/abort.3.html). Action - `core` */
  ABRT: 6
  /** Erroneous arithmetic operation. Action - `core` */
  FPE: 8
  /** Invalid memory reference. Action - `core` */
  SEGV: 11
  /** Termination signal. Action - `term` */
  TERM: 15
  /** Hangup detected on controlling terminal or death of controlling process. Action - `term` */
  HUP: 1
  /** Quit from keyboard. Action - `core` */
  QUIT: 3
  /** Trace/breakpoint trap. Action - `core` */
  TRAP: 5
  /**
   * Kill signal. Action - `term`
   *
   * Cannot be modified, intercepted, or ignored at the code level.
   */
  KILL: 9
  /** Broken pipe: write to pipe with no readers; see [pipe(7)](https://man7.org/linux/man-pages/man7/pipe.7.html). Action - `term` */
  PIPE: 13
  /** Timer signal from [alarm(2)](https://man7.org/linux/man-pages/man2/alarm.2.html). Action - `term` */
  ALRM: 14
  /** Stack fault on coprocessor (unused). Action - `term` */
  STKFLT: 16
  /** Power failure (System V). Action - `term` */
  PWR: 30
  /** Bus error (bad memory access). Action - `core` */
  BUS: 7
  /** Bad system call (SVr4); see also [seccomp(2)](https://man7.org/linux/man-pages/man2/seccomp.2.html). Action - `core` */
  SYS: 31
  /** Urgent condition on socket (4.2BSD). Action - `ign` */
  URG: 23
  /**
   * Stop process. Action - `stop`
   *
   * Cannot be modified, intercepted, or ignored at the code level.
   */
  STOP: 19
  /** Stop typed at terminal. Action - `stop` */
  TSTP: 20
  /** Continue if stopped. Action - `cont` */
  CONT: 18
  /** Child stopped, terminated, or continued. Action - `ign` */
  CHLD: 17
  /** Terminal input for background process. Action - `stop` */
  TTIN: 21
  /** Terminal output for background process. Action - `stop` */
  TTOU: 22
  /** I/O now possible (4.2BSD). Action - `term` */
  POLL: 29
  /** File size limit exceeded (4.2BSD), see [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html). Action - `core` */
  XFSZ: 25
  /** CPU time limit exceeded (4.2BSD), see [setrlimit(2)](https://man7.org/linux/man-pages/man2/setrlimit.2.html). Action - `core` */
  XCPU: 24
  /** Virtual alarm clock (4.2BSD). Action - `term` */
  VTALRM: 26
  /** Profiling timer expired. Action - `term` */
  PROF: 27
  /** User-defined signal 1. Action - `term` */
  USR1: 10
  /** User-defined signal 2. Action - `term` */
  USR2: 12
}

export type TSigName = keyof TSig
export type TSigCode = TSig[keyof TSig]

export type TSignalName = TSigName | Lowercase<TSigName> | `SIG${TSigName}` | `sig${Lowercase<TSigName>}`
export type TSignalCode = TSigCode

// prettier-ignore
export type TSignal = TSigName extends infer Name extends keyof TSig
  ? Name extends any
    ? {
      name: Name
      code: TSig[Name]
    }
    : never
  : never

export type TSignalArg = LiteralUnion<TSignalName, string> | LiteralUnion<TSignalCode, number>
