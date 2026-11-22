/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { ReadableStream } from 'stream/web'
import fs from 'node:fs'
import fsp from 'node:fs/promises'
import { PassThrough, Readable } from 'node:stream'
import { pipeline } from 'node:stream/promises'
import { constants, createZstdCompress, createZstdDecompress } from 'node:zlib'
import path from 'pathe'

export const ZST_EXT = '.zst'

export function isCompressedFilePath(filePath: string): boolean {
  return path.extname(filePath) === ZST_EXT
}

export function getSourceFilePath(filePath: string): string {
  return path.join(path.dirname(filePath), path.basename(filePath, ZST_EXT))
}

export function getCompressedFilePath(filePath: string): string {
  return `${getSourceFilePath(filePath)}${ZST_EXT}`
}

export function ensureFileDirSync(filePath: string): void {
  const fileDir = path.dirname(filePath)

  if (!fs.existsSync(fileDir)) {
    fs.mkdirSync(fileDir, { recursive: true })
  }
}

export function unlinkFile(filePath: string): void {
  try {
    fs.unlinkSync(filePath)
  } catch {
    // File removal is best-effort cleanup.
  }
}

export function existsFileSync(filePath: string): boolean {
  return fs.existsSync(filePath)
}

export async function saveFile(
  filePath: string,
  content: string | Buffer | Readable | ReadableStream,
  opts?: {
    compress?: boolean
  },
): Promise<void> {
  // prettier-ignore
  // const sourceStream = typeof content === 'string' || Buffer.isBuffer(content)
  //   ? Readable.from(content)
  //   : content instanceof Readable
  //     ? content
  //     : Readable.fromWeb(content)
  let sourceStream: Readable

  if (typeof content === 'string' || Buffer.isBuffer(content)) {
    sourceStream = new Readable({
      read() {
        const buffer = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf-8')
        this.push(buffer)
        this.push(null)
      },
    })
  } else if (content instanceof Readable) {
    sourceStream = content
  } else {
    sourceStream = Readable.fromWeb(content)
  }

  const isCompressNeeded = opts?.compress || isCompressedFilePath(filePath)

  const targetFilePath = isCompressNeeded ? getCompressedFilePath(filePath) : filePath
  const transformStream =
    isCompressNeeded ?
      createZstdCompress({
        chunkSize: 1024 * 1024 * 128,
        params: {
          [constants.ZSTD_c_compressionLevel]: 7,
        },
      })
    : new PassThrough()

  try {
    ensureFileDirSync(targetFilePath)
    await pipeline(sourceStream, transformStream, fs.createWriteStream(targetFilePath))
  } catch (err) {
    unlinkFile(targetFilePath)

    throw err
  }
}

export async function readFile(filePath: string): Promise<string | null> {
  if (isCompressedFilePath(filePath)) {
    if (existsFileSync(filePath)) {
      const decompressedStream = fs.createReadStream(filePath).pipe(createZstdDecompress())

      const chunks: Buffer[] = []
      for await (const chunk of decompressedStream) {
        chunks.push(Buffer.from(chunk))
      }

      return Buffer.concat(chunks).toString('utf-8')
    } else {
      // throw new Error(`File not found: ${filePath}`)
      return null
    }
  } else if (existsFileSync(filePath)) {
    return await fsp.readFile(filePath, 'utf-8')
  } else {
    // throw new Error(`File not found:\n\t${filePath}`)
    return null
  }
}
