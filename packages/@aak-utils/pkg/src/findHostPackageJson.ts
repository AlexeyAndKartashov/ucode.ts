/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybePromise } from '@aak-core/types'
import { isThenable } from '@aak-core/_'
import { __dirname } from '@aak-utils/path'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { packageUp, packageUpSync } from 'package-up'

export type FindHostPackageJsonOptions = {
  cwd?: string
}

export async function findHostPackageJson(opts?: FindHostPackageJsonOptions): Promise<string | null> {
  return (await findHostPackageJsonImpl(packageUp, opts)) ?? null
}

export function findHostPackageJsonSync(opts?: FindHostPackageJsonOptions): string | null {
  return findHostPackageJsonImpl(packageUpSync, opts) ?? null
}

const SELF_DIRNAME = __dirname(import.meta)
const STACK_ROW_SCRIPT_RE = /^\s*at [^(]*?\(?(.+?)(?::\d+){0,2}?\)?$/

function findHostPackageJsonImpl(packageUpImpl: typeof packageUp, opts?: FindHostPackageJsonOptions): Promise<string | undefined>
function findHostPackageJsonImpl(packageUpImpl: typeof packageUpSync, opts?: FindHostPackageJsonOptions): string | undefined
function findHostPackageJsonImpl(
  packageUpImpl: typeof packageUp | typeof packageUpSync,
  opts?: FindHostPackageJsonOptions,
): MaybePromise<string | undefined> {
  if (opts?.cwd) {
    return packageUpImpl({ cwd: opts.cwd })
  }

  let hostScriptUrlOrPath: string | null
  try {
    const err = new Error()
    Error.captureStackTrace(err, findHostPackageJson)
    throw err
  } catch (err) {
    const row = (err as Error).stack?.split('\n')[1] ?? null
    hostScriptUrlOrPath = row?.match(STACK_ROW_SCRIPT_RE)?.[1] ?? null
  }

  let hostPkgPath: MaybePromise<string | undefined> = undefined

  if (hostScriptUrlOrPath) {
    try {
      const hostScriptPath = hostScriptUrlOrPath.startsWith('file:') ? fileURLToPath(hostScriptUrlOrPath) : hostScriptUrlOrPath
      const hostScriptDirnamePath = dirname(hostScriptPath)
      if (hostScriptDirnamePath !== '.') {
        hostPkgPath = packageUpImpl({ cwd: hostScriptDirnamePath })
      }
      // eslint-disable-next-line no-empty
    } catch {}
  }

  return isThenable(hostPkgPath) ? hostPkgPath.then(onHostPkgPathByStackTrace) : onHostPkgPathByStackTrace(hostPkgPath)

  function onHostPkgPathByStackTrace(hostPkgPath: string | undefined) {
    if (hostPkgPath) {
      return hostPkgPath
    }

    const result = packageUpImpl({ cwd: process.cwd() })

    return isThenable(result) ? result.then(onHostPkgPathByCwd) : onHostPkgPathByCwd(result)
  }

  function onHostPkgPathByCwd(hostPkgPath: string | undefined) {
    const selfPkgPath = packageUpImpl({ cwd: SELF_DIRNAME })

    return isThenable(selfPkgPath) ?
        selfPkgPath.then((selfPkgPath) => onSelfPkgPath(hostPkgPath, selfPkgPath))
      : onSelfPkgPath(hostPkgPath, selfPkgPath)
  }

  function onSelfPkgPath(hostPkgPath: string | undefined, selfPkgPath: string | undefined) {
    if (hostPkgPath && hostPkgPath !== selfPkgPath) {
      return hostPkgPath
    }

    if (selfPkgPath) {
      return packageUpImpl({ cwd: dirname(dirname(selfPkgPath)) })
    }

    return undefined
  }
}

// export async function findHostPackageJson(opts?: FindHostPackageJsonOptions): Promise<string | null> {
//   if (opts?.cwd) {
//     return (await packageUp({ cwd: opts.cwd })) ?? null
//   }

//   let hostScriptUrlOrPath: string | null = null
//   try {
//     const err = new Error
//     Error.captureStackTrace(err, findHostPackageJson)
//     throw err
//   } catch (err) {
//     const row = (err as Error).stack?.split('\n')[1] ?? null
//     hostScriptUrlOrPath = row?.match(STACK_ROW_SCRIPT_RE)?.[1] ?? null
//   }

//   let hostPkgPath: string | null = null

//   if (hostScriptUrlOrPath) {
//     try {
//       const hostScriptPath = hostScriptUrlOrPath.startsWith('file:') ? fileURLToPath(hostScriptUrlOrPath) : hostScriptUrlOrPath
//       const hostScriptDirnamePath = dirname(hostScriptPath)
//       if (hostScriptDirnamePath !== '.') {
//         hostPkgPath = (await packageUp({ cwd: hostScriptDirnamePath })) ?? null
//       }
//     } catch {}
//   }

//   if (hostPkgPath) {
//     return hostPkgPath
//   }

//   hostPkgPath = (await packageUp({ cwd: process.cwd() })) ?? null
//   const selfPkgPath = (await packageUp({ cwd: SELF_DIRNAME })) ?? null

//   if (hostPkgPath && hostPkgPath === selfPkgPath) {
//     hostPkgPath = (await packageUp({ cwd: dirname(dirname(selfPkgPath)) })) ?? null
//   }

//   return hostPkgPath
// }

// export function findHostPackageJsonSync(opts?: FindHostPackageJsonOptions): string | null {
//   if (opts?.cwd) {
//     return (packageUpSync({ cwd: opts.cwd })) ?? null
//   }

//   let hostScriptUrlOrPath: string | null = null
//   try {
//     const err = new Error
//     Error.captureStackTrace(err, findHostPackageJsonSync)
//     throw err
//   } catch (err) {
//     const row = (err as Error).stack?.split('\n')[1] ?? null
//     hostScriptUrlOrPath = row?.match(STACK_ROW_SCRIPT_RE)?.[1] ?? null
//   }

//   let hostPkgPath: string | null = null

//   if (hostScriptUrlOrPath) {
//     try {
//       const hostScriptPath = hostScriptUrlOrPath.startsWith('file:') ? fileURLToPath(hostScriptUrlOrPath) : hostScriptUrlOrPath
//       const hostScriptDirnamePath = dirname(hostScriptPath)
//       if (hostScriptDirnamePath !== '.') {
//         hostPkgPath = (packageUpSync({ cwd: hostScriptDirnamePath })) ?? null
//       }
//     } catch {}
//   }

//   if (hostPkgPath) {
//     return hostPkgPath
//   }

//   hostPkgPath = (packageUpSync({ cwd: process.cwd() })) ?? null
//   const selfPkgPath = (packageUpSync({ cwd: SELF_DIRNAME })) ?? null

//   if (hostPkgPath && hostPkgPath === selfPkgPath) {
//     hostPkgPath = (packageUpSync({ cwd: dirname(dirname(selfPkgPath)) })) ?? null
//   }

//   return hostPkgPath
// }
