/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import fs from 'node:fs'
import os from 'node:os'
import { isNodeError } from '../isNodeError.ts'

export async function detectFileLineEnding(filePath: string): Promise<typeof os.EOL | null> {
  const stream = fs.createReadStream(filePath, { highWaterMark: 1024 })

  let prevByte = null

  try {
    for await (const chunk of stream) {
      for (let i = 0; i < chunk.length; i++) {
        const currentByte = chunk[i]

        // LF (\n)
        if (currentByte === 10) {
          // CR (\r)
          const isBufferCr = prevByte === 13

          stream.destroy()

          return isBufferCr ? '\r\n' : '\n'
        }

        prevByte = currentByte
      }
    }
  } catch (error) {
    if (isNodeError(error) && error.code !== 'ERR_STREAM_DESTROYED') {
      throw error
    }
  }

  // return os.EOL
  return null
}
