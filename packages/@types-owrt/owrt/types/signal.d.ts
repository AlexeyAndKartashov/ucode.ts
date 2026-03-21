export type TSignal<WithSigPrefix extends boolean = true, WithLowercase extends boolean = true> =
  | TSignalCode
  | TSignalName<WithSigPrefix, WithLowercase>

export type TSignalCode = TSignalCodeByName[keyof TSignalCodeByName]

export type TSignalName<WithSigPrefix extends boolean = true, WithLowercase extends boolean = true> =
  | keyof TSignalCodeByName
  | (WithSigPrefix extends true ? `SIG${keyof TSignalCodeByName}` : never)
  | (WithLowercase extends true ? Lowercase<TSignalName<WithSigPrefix, false>> : never)

export type TSignalCodeByName = {
  /** Hangup */
  HUP: 1
  /** Interactive attention signal */
  INT: 2
  /** Quit */
  QUIT: 3
  /** Illegal instruction */
  ILL: 4
  /** Trace/breakpoint trap */
  TRAP: 5
  /** Abnormal termination */
  ABRT: 6
  /** Bus error */
  BUS: 7
  /** Erroneous arithmetic operation */
  FPE: 8
  /** Killed */
  KILL: 9
  /** User-defined signal 1 */
  USR1: 10
  /** Invalid access to storage */
  SEGV: 11
  /** User-defined signal 2 */
  USR2: 12
  /** Broken pipe */
  PIPE: 13
  /** Alarm clock */
  ALRM: 14
  /** Termination request */
  TERM: 15
  /** Stack fault (obsolete) */
  STKFLT: 16
  /** Child terminated or stopped */
  CHLD: 17
  /** Power failure imminent */
  CONT: 18
  /** Background read from control terminal */
  STOP: 19
  /** Keyboard stop */
  TSTP: 20
  /** Continue */
  TTIN: 21
  /** Background write to control terminal */
  TTOU: 22
  /** Pollable event occurred (System V) */
  URG: 23
  /** CPU time limit exceeded */
  XCPU: 24
  /** File size limit exceeded */
  XFSZ: 25
  /** Virtual timer expired */
  VTALRM: 26
  /** Profiling timer expired */
  PROF: 27
  /** Urgent data is available at a socket */
  POLL: 29
  /** Stop, unblockable */
  PWR: 30
  /** Bad system call */
  SYS: 31
}
