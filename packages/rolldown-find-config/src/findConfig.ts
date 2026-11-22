/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { readdirSync } from 'node:fs'
import { readdir } from 'node:fs/promises'

// https://github.com/rolldown/rolldown/blob/a1fc3448ff8d52a95edc8cece06d6ba32a35f9c0/packages/rolldown/src/utils/load-config.ts#L62-L75
const SUPPORTED_JS_CONFIG_FORMATS = ['.js', '.mjs', '.cjs']
const SUPPORTED_TS_CONFIG_FORMATS = ['.ts', '.mts', '.cts']
const SUPPORTED_CONFIG_FORMATS = [...SUPPORTED_JS_CONFIG_FORMATS, ...SUPPORTED_TS_CONFIG_FORMATS]

export const DEFAULT_CONFIG_BASENAME = 'rolldown.config'

export function findConfigFileName(filesInWorkingDirectory: Set<string>): string | null {
  for (const extension of SUPPORTED_CONFIG_FORMATS) {
    const fileName = `${DEFAULT_CONFIG_BASENAME}${extension}`

    if (filesInWorkingDirectory.has(fileName)) {
      return fileName
    }
  }

  return null
}

export async function findConfig(opts?: { cwd?: string | null }): Promise<string | null> {
  const cwd = (opts ?? {}).cwd ?? process.cwd()
  return findConfigFileName(new Set(await readdir(cwd)))
}

export function findConfigSync(opts?: { cwd?: string | null }): string | null {
  const cwd = (opts ?? {}).cwd ?? process.cwd()
  return findConfigFileName(new Set(readdirSync(cwd)))
}
