import type { Maybe, MaybeArray } from '@ucode-ts/types'
import { type IFsFile, error as fsError, mkstemp } from 'fs'
import { isArray, isNumber } from 'ucode-lib-loudash'
import { shellquote } from './shellquote.uc.ts'

export const EXEC_ERROR_CODE = -1

type Command = MaybeArray<string>

type ExecReturnTypeSuccess<C extends Command = Command> = {
  command: C
  code: number
}

// prettier-ignore
type ExecReturnType<C extends Command = Command> = ExecReturnTypeSuccess<C>

// prettier-ignore
type ExecCallbackArg =
  & ExecReturnType<string>
  & {
    stdout: IFsFile
    stderr: IFsFile
  }

type ExecCallback = (args: ExecCallbackArg) => unknown

/**
 * If command is string then it will be executed as `/bin/sh -c`.
 *
 * If command is array of strings then it will be executed directly with `execvp`.
 */
export function exec<
  const Cmd extends Command,
  const Cb extends Maybe<ExecCallback | undefined>,
  const CbReturnType extends ReturnType<NonNullable<Cb>>,
>(command: Command, cb?: Cb): null | undefined extends Cb ? ExecReturnType<Cmd> : CbReturnType
export function exec<
  const Cmd extends Command,
  const Cb extends Maybe<ExecCallback | undefined>,
  const CbReturnType extends ReturnType<NonNullable<Cb>>,
>(command: Cmd, timeout: number, cb?: Cb): null | undefined extends Cb ? ExecReturnType<Cmd> : CbReturnType
export function exec<const Cb extends Maybe<ExecCallback | undefined>, const CbReturnType extends ReturnType<NonNullable<Cb>>>(
  command: Command,
  arg1?: Maybe<number> | Cb,
  arg2?: Cb,
): ExecReturnType | CbReturnType {
  const timeout = isNumber(arg1) ? arg1 : null
  const cb = !isNumber(arg1) ? arg1 : arg2

  if (!cb) {
    const code = system(command, timeout)
    return {
      command,
      code: code ?? EXEC_ERROR_CODE,
    }
  }

  const stdout = mkstemp()
  if (!stdout) die(fsError())

  const stderr = mkstemp()
  if (!stderr) die(fsError())

  // prettier-ignore
  const cmd = isArray(command)
    ? join(' ', map(command, shellquote))
    : command

  const code = system(`${cmd} >&${stdout.fileno()} 2>&${stderr.fileno()}`, timeout)
  const res: ExecReturnType<string> = {
    command: cmd,
    code: code ?? EXEC_ERROR_CODE,
  }

  stdout.seek(0)
  stderr.seek(0)

  const retVal = cb({ ...res, stdout, stderr })

  stdout.close()
  stderr.close()

  return retVal as CbReturnType
}
