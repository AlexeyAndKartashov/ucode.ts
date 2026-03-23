import { mkstemp, type IFsFile, error } from 'fs'
import type { Maybe, MaybeArray } from '@ucode-ts/types'
import { flatten, flow, isNumber } from 'ucode-lib-loudash'

export function shellquote(s: string): string {
  return `'${replace(s, "'", "'\\''")}'`
}

type ExecReturnType = {
  command: string
  code: Maybe<number>
}

type ExecCallbackArg = ExecReturnType & {
  stdout: IFsFile
  stderr: IFsFile
}

type ExecCallback = (args: ExecCallbackArg) => unknown

export function exec<const Cb extends Maybe<ExecCallback | undefined>, const CbReturnType extends ReturnType<NonNullable<Cb>>>(
  command: MaybeArray<string>,
  cb?: Cb,
): null | undefined extends Cb ? ExecReturnType : CbReturnType
export function exec<const Cb extends Maybe<ExecCallback | undefined>, const CbReturnType extends ReturnType<NonNullable<Cb>>>(
  command: MaybeArray<string>,
  timeout: number,
  cb?: Cb,
): null | undefined extends Cb ? ExecReturnType : CbReturnType
export function exec<const Cb extends Maybe<ExecCallback | undefined>, const CbReturnType extends ReturnType<NonNullable<Cb>>>(
  command: MaybeArray<string>,
  arg1?: Maybe<number> | Cb,
  arg2?: Cb,
): ExecReturnType | CbReturnType {
  const timeout = isNumber(arg1) ? arg1 : null
  const cb = !isNumber(arg1) ? arg1 : arg2

  const cmd = flow(
    () => flatten([command]),
    (_) => join(' ', _),
  )()

  if (!cb) {
    const code = system(cmd, timeout)

    return {
      command: cmd,
      code,
    }
  }

  const stdout = mkstemp()
  if (!stdout) die(error())

  const stderr = mkstemp()
  if (!stderr) die(error())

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

  return retVal as CbReturnType
}
