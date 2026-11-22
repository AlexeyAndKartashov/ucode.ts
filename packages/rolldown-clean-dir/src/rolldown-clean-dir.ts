/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { RolldownOptions } from 'rolldown'
import { isNonNullable, isNullable } from '@aak-core/_'
import { isNodeError } from '@aak-utils/node'
import { markAsDirectory } from '@aak-utils/path'
import { rm } from 'node:fs/promises'
import { cpus } from 'node:os'
import { dirname, resolve } from 'node:path'
import { pMapIterable } from 'p-map'
import { loadConfig } from 'rolldown/config'
import type { RolldownCleanDirCleanOpts, RolldownCleanDirEntryResult, RolldownCleanDirError } from './types.ts'

export async function rolldownCleanDir(tsconfigPath: string, opts?: RolldownCleanDirCleanOpts): Promise<string[]> {
  const deleted = new Set<string>()
  const errors = new Set<RolldownCleanDirError>()

  for await (const { entry, error } of rolldownCleanDirIterable(tsconfigPath, opts)) {
    if (error) {
      errors.add(error)
    } else {
      deleted.add(entry)
    }
  }

  if (errors.size > 0) {
    throw new AggregateError(errors, `Failed to delete ${errors.size} entries during rolldown-clean-dir`)
  }

  return Array.from(deleted)
}

export async function* rolldownCleanDirIterable(
  configPath: string,
  opts?: RolldownCleanDirCleanOpts,
): AsyncGenerator<RolldownCleanDirEntryResult> {
  const { concurrency = cpus().length } = opts ?? {}

  const entries = await collectEntries(configPath)

  yield* pMapIterable(
    entries,
    async (entry) => {
      const result: RolldownCleanDirEntryResult = {
        entry,
        error: null,
      }

      try {
        await rm(entry, { recursive: true, force: true })
      } catch (err) {
        if (isNodeError(err) && err.code === 'ENOENT') {
          // do nothing if is not exists
        } else {
          const error = err instanceof Error ? err : new Error(String(err))

          ;(error as RolldownCleanDirError).entry = entry
          result.error = error as RolldownCleanDirError
        }
      }

      return result
    },
    { concurrency },
  )
}

export async function collectEntries(configPath: string): Promise<string[]> {
  const options = await resolveOptions(resolve(configPath))
  return getTargets(options, dirname(configPath))
}

export async function resolveOptions(configPath: string): Promise<RolldownOptions[]> {
  const config = await loadConfig(configPath)
  const opts = typeof config === 'function' ? await config({}) : config

  if (typeof opts !== 'object' || isNullable(opts)) {
    throw new Error(`Invalid configuration from ${configPath}: expected object or array, got ${opts}`)
  }

  return [opts].flat().filter(isNonNullable)
}

export function getTargets(opts: Awaited<ReturnType<typeof resolveOptions>>, configDir: string): string[] {
  return opts
    .flatMap((opts) =>
      [opts.output]
        .flat()
        .filter(isNonNullable)
        .flatMap((output) => {
          const { dir, file, sourcemap } = output

          if (dir) return markAsDirectory(resolve(configDir, dir))

          if (file) {
            const filePath = resolve(configDir, file)
            return [filePath, sourcemap && sourcemap !== 'inline' ? `${filePath}.map` : null]
          }

          return null
        }),
    )
    .filter(isNonNullable)
    .filter((item, idx, arr) => arr.indexOf(item) === idx)
}
