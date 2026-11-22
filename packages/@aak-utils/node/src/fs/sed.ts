/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybePromise } from '@aak-core/types'
import type { PathLike } from 'node:fs'
import { randomBytes } from 'node:crypto'
import fsp from 'node:fs/promises'
import os from 'node:os'
import lockfile from 'proper-lockfile'
import { detectFileLineEnding } from './detectFileLineEnding.ts'
import { exists } from './exists.ts'

type MapFn = (line: string, idx: number, meta: { isFirst: boolean; isLast: boolean }) => MaybePromise<string | string[] | null>

export async function sed(targetPath: PathLike, mapFn: MapFn, opts?: { backup?: boolean; backupExt?: string }): Promise<void> {
  const realPath = await fsp.realpath(targetPath)
  const tempPath = await getFileTempPath(realPath)

  const backupExt = opts?.backupExt ? `${!opts.backupExt.startsWith('.') ? '.' : ''}${opts.backupExt}` : '.bak'
  const backupPath = (opts?.backup ?? true) ? `${realPath}${backupExt}` : null

  let releaseLock: Awaited<ReturnType<typeof lockfile.lock>> | null = null
  let hasChanges = false
  let isSuccess = false

  let fhs: fsp.FileHandle | null = null
  let fht: fsp.FileHandle | null = null

  try {
    releaseLock = await lockfile.lock(realPath, { stale: 10000, update: 2000 })

    const originalStats = await fsp.stat(realPath)
    const lineEnding = (await detectFileLineEnding(realPath)) ?? os.EOL

    if (backupPath) {
      await fsp.copyFile(realPath, backupPath, fsp.constants.COPYFILE_FICLONE)
    }

    fhs = await fsp.open(realPath)
    fht = await fsp.open(tempPath, 'w', originalStats.mode)

    // Very slow implementation

    // let idx = 0
    // let prevLine: string | null = null
    // let line: string | null = null
    // for await (line of fhs.readLines()) {
    //   if (prevLine !== null) {
    //     await handleLine(prevLine, idx, { isFirst: !idx, isLast: false })
    //     idx += 1
    //   }
    //   prevLine = line
    // }

    // if (line !== null) {
    //   await handleLine(line, idx, { isFirst: !idx, isLast: true })
    // }

    // async function handleLine(...args: Parameters<MapFn>) {
    //   const [line, idx, meta] = args
    //   const result = await iteratee(line, idx, meta)

    //   if (result === null || (Array.isArray(result) && !result.length)) {
    //     hasChanges = true
    //   } else {
    //     const newLines = [result ?? line].flat().join(lineEnding)
    //     hasChanges ||= line !== newLines
    //     await fht!.write(newLines + lineEnding)
    //   }
    // }

    // Fast implementation

    const bufferSize = 64 * 1024
    const buffer = Buffer.alloc(bufferSize)

    let leftover = ''
    let idx = 0
    let totalBytesRead = 0

    while (true) {
      const { bytesRead } = await fhs.read(buffer, 0, bufferSize, null)
      totalBytesRead += bytesRead

      const isLastChunk = totalBytesRead === originalStats.size

      const chunk = leftover + buffer.toString('utf8', 0, bytesRead)

      const lines = chunk.split(lineEnding)

      leftover = !chunk.endsWith(lineEnding) && !isLastChunk ? (lines.pop() ?? '') : ''

      const processedLines: string[] = []
      const linesCount = lines.length

      let isLast = false
      for (let i = 0; i < linesCount; i++) {
        const line = lines[i]!

        isLast = isLastChunk && i === linesCount - 1

        const result = await mapFn(line, idx, { isFirst: idx === 0, isLast })
        if (result === null || (Array.isArray(result) && !result.length)) {
          hasChanges = true
        } else {
          const newLines = [result ?? line].flat().join(lineEnding)
          hasChanges ||= line !== newLines
          processedLines.push(newLines)
        }
        idx++
      }

      if (processedLines.length > 0) {
        await fht.write(processedLines.join(lineEnding) + (!isLast ? lineEnding : ''))
      }

      if (isLast) break
    }

    // /Fast implementation

    await fhs.close()
    fhs = null

    if (hasChanges) {
      try {
        const tempStats = await fht.stat()
        if (tempStats.uid !== originalStats.uid || tempStats.gid !== originalStats.gid) {
          await fht.chown(originalStats.uid, originalStats.gid)
        }
        await fht.chmod(originalStats.mode)
      } catch (err) {
        console.warn(`[warn] Failed to change the file owner: ${err instanceof Error ? err.message : err}`)
      } finally {
        await fht.close()
        fht = null
      }

      await fsp.rename(tempPath, realPath)
    } else {
      await fht.close()
      fht = null
    }

    isSuccess = true
  } finally {
    try {
      await fhs?.close()
      // eslint-disable-next-line no-empty
    } catch {}
    try {
      await fht?.close()
      // eslint-disable-next-line no-empty
    } catch {}

    if (!isSuccess || !hasChanges) {
      try {
        await fsp.unlink(tempPath)
        // eslint-disable-next-line no-empty
      } catch {}

      try {
        backupPath && (await fsp.unlink(backupPath))
        // eslint-disable-next-line no-empty
      } catch {}
    }

    await releaseLock?.()
  }
}

async function getFileTempPath(filePath: string): Promise<string> {
  let tmpFilePath: string
  do {
    tmpFilePath = `${filePath}.${randomBytes(3).toString('hex')}`
  } while (await exists(tmpFilePath))

  return tmpFilePath
}
