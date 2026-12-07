/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { IFsFile } from 'fs'
import type { Maybe, MaybeArray } from 'loudash.ucode/types'
import * as fs from 'fs'
import { isArray, isNumber } from 'loudash.ucode'
import { shellquote } from './shellquote.uc.ts'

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
      code,
    }
  }

  const stdout = fs.mkstemp()
  if (!stdout) die(fs.error())

  const stderr = fs.mkstemp()
  if (!stderr) die(fs.error())

  // prettier-ignore
  const cmd = isArray(command)
    ? join(' ', map(command, shellquote))
    : command

  const code = system(`${cmd} >&${stdout.fileno()} 2>&${stderr.fileno()}`, timeout)
  const res: ExecReturnType<string> = {
    command: cmd,
    code,
  }

  if (!stdout.seek(0) || !stderr.seek(0)) {
    die(fs.error())
  }

  const retVal = cb({ ...res, stdout, stderr })

  stdout.close()
  stderr.close()

  return retVal as CbReturnType
}
