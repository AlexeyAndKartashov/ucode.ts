/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isJson } from '@aak-core/_'
import findCacheDirectory from 'find-cache-directory'
import fs from 'node:fs'
import os from 'node:os'
import { join, resolve } from 'node:path'

export function findCacheFileByName(fileName: string): string {
  // Find default cache file `./node_modules/.cache/process-files/{cacheFilename}` using https://github.com/sindresorhus/find-cache-directory
  const cacheDir = findCacheDirectory({ name: 'process-files', create: true }) || os.tmpdir()
  return join(cacheDir, fileName)
}

export function findCacheFileByPath(filePath: string): string {
  const cacheFile = resolve(filePath)

  const stat = fs.statSync(cacheFile)
  if (stat) {
    if (stat.isDirectory()) {
      throw new Error(`Resolved cache file '${cacheFile}' is a directory`)
    }

    const data = fs.readFileSync(cacheFile, 'utf8')
    if (!isJson(data)) {
      throw new Error(`'${cacheFile}' isn't a valid JSON file`)
    }
  }

  return cacheFile
}
