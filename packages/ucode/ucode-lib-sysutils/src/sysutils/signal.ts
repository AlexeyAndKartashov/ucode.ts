import type { TSignal, TSignalName, TSignalCode, TSignalCodeByName } from '@types-owrt/owrt/types'
import { isNumber, startsWith } from 'ucode-lib-loudash'

export { type TSignal, type TSignalName, type TSignalCode, type TSignalCodeByName } from '@types-owrt/owrt/types'

export const SIGNUM_BY_NAME: TSignalCodeByName = {
  /** Hangup */
  HUP: 1,
  /** Interactive attention signal */
  INT: 2,
  /** Quit */
  QUIT: 3,
  /** Illegal instruction */
  ILL: 4,
  /** Trace/breakpoint trap */
  TRAP: 5,
  /** Abnormal termination */
  ABRT: 6,
  /** Bus error */
  BUS: 7,
  /** Erroneous arithmetic operation */
  FPE: 8,
  /** Killed */
  KILL: 9,
  /** User-defined signal 1 */
  USR1: 10,
  /** Invalid access to storage */
  SEGV: 11,
  /** User-defined signal 2 */
  USR2: 12,
  /** Broken pipe */
  PIPE: 13,
  /** Alarm clock */
  ALRM: 14,
  /** Termination request */
  TERM: 15,
  /** Stack fault (obsolete) */
  STKFLT: 16,
  /** Child terminated or stopped */
  CHLD: 17,
  /** Power failure imminent */
  CONT: 18,
  /** Background read from control terminal */
  STOP: 19,
  /** Keyboard stop */
  TSTP: 20,
  /** Continue */
  TTIN: 21,
  /** Background write to control terminal */
  TTOU: 22,
  /** Pollable event occurred (System V) */
  URG: 23,
  /** CPU time limit exceeded */
  XCPU: 24,
  /** File size limit exceeded */
  XFSZ: 25,
  /** Virtual timer expired */
  VTALRM: 26,
  /** Profiling timer expired */
  PROF: 27,
  /** Urgent data is available at a socket */
  POLL: 29,
  /** Stop, unblockable */
  PWR: 30,
  /** Bad system call */
  SYS: 31,
}

export function getSignalNum(signal: TSignal): TSignalCode {
  if (isNumber(signal)) {
    return signal
  }

  let signame = uc(signal)

  const prefix = 'SIG'
  if (startsWith(signame, prefix)) {
    signame = substr(signame, 0, length(prefix)) as TSignalName<false, false>
  }

  return SIGNUM_BY_NAME[signame as TSignalName<false, false>]
}
