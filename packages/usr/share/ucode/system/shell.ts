import { mkstemp, type IFsFile } from 'fs'
import { flatten, flow, isFunction, isNumber } from 'loudash'
import type { Maybe, MaybeArray } from 'ucode-tsutils'

export function shellquote(s: string): string {
  return `'${replace(s, "'", "'\\''")}'`
}

type TExecCallback<RetVal> = (args: { command: string; code: Maybe<number>; stdout: IFsFile; stderr: IFsFile }) => RetVal

export function exec<const RetVal>(command: MaybeArray<string>, cb: TExecCallback<RetVal>): NoInfer<RetVal>
export function exec<const RetVal>(command: MaybeArray<string>, timeout: number, cb: TExecCallback<RetVal>): NoInfer<RetVal>

export function exec<const RetVal>(
  command: MaybeArray<string>,
  arg1: Maybe<number> | TExecCallback<RetVal>,
  arg2?: Maybe<TExecCallback<RetVal>>,
): NoInfer<RetVal> {
  const timeout = isNumber(arg1) ? arg1 : null
  const cb = isFunction(arg1) ? arg1 : arg2!

  const stdout = mkstemp()
  const stderr = mkstemp()

  const cmd = flow(
    () => flatten([command]),
    (_) => join(' ', _),
  )()

  const code = system(`${cmd} >&${stdout.fileno()} 2>&${stderr.fileno()}`, timeout)

  stdout.seek(0)
  stderr.seek(0)

  const retVal = cb({
    command: cmd,
    code,
    stdout,
    stderr,
  })

  stdout.close()
  stderr.close()

  return retVal
}
