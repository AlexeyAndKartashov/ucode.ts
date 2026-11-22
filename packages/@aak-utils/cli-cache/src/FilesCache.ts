/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Maybe, TUnknownObject } from '@aak-core/types'
import { stringify } from '@aak-core/_'
import { createHash } from '@aak-utils/create-hash'
import fileEntryCache, {
  type FileDescriptor,
  type FileDescriptorMeta,
  FileEntryCache,
  type GetFileDescriptorOptions,
} from 'file-entry-cache'
import fs from 'node:fs'
import packageJson from '../package.json' with { type: 'json' }

export type IEntryCacheExtraData = TUnknownObject

export class FilesCache {
  #useCheckSum: boolean
  #fileEntryCache: FileEntryCache
  #cacheExtraDataHashDefault: Maybe<string>

  constructor(cacheFilepath: string, cacheStrategy: 'content' | 'metadata' = 'content', cacheExtraDataDefault?: IEntryCacheExtraData) {
    const useCheckSum = cacheStrategy === 'content'

    try {
      this.#fileEntryCache = fileEntryCache.createFromFile(cacheFilepath, {
        useCheckSum,
      })
    } catch (err) {
      // https://github.com/prettier/prettier/issues/17092
      // If `createFromFile()` fails, it's probably because the format
      // of cache file changed, it happened when we release v3.5.0
      if (fs.existsSync(cacheFilepath)) {
        fs.unlinkSync(cacheFilepath)
        // retry
        this.#fileEntryCache = fileEntryCache.createFromFile(cacheFilepath, {
          useCheckSum,
        })
      } else {
        throw err
      }
    }

    this.#cacheExtraDataHashDefault = cacheExtraDataDefault ? getExtraDataHash(cacheExtraDataDefault) : null

    const getFileDescriptor = this.#fileEntryCache.getFileDescriptor.bind(this.#fileEntryCache)

    this.#fileEntryCache.getFileDescriptor = (
      filePath: string,
      options?: GetFileDescriptorOptions,
      cacheExtraData?: IEntryCacheExtraData,
    ): FileDescriptor => {
      const descriptor = getFileDescriptor(filePath, {
        useModifiedTime: !this.#useCheckSum,
        ...options,
      })

      if (descriptor.err || descriptor.notFound || descriptor.changed) return descriptor

      if (!descriptor.changed) {
        const { data } = getDescriptorMeta(descriptor)
        const existedExtraDataHash = data?.extraDataHash ?? null
        const extraDataHash = cacheExtraData ? getExtraDataHash(cacheExtraData) : this.#cacheExtraDataHashDefault

        descriptor.changed = existedExtraDataHash !== extraDataHash
      }

      return descriptor
    }

    this.#useCheckSum = useCheckSum
  }

  getFileDescriptor(filePath: string, cacheExtraData?: IEntryCacheExtraData, options?: GetFileDescriptorOptions): FileDescriptorWithData {
    // @ts-expect-error -- file-entry-cache types omit the supported cacheExtraData argument
    return this.#fileEntryCache.getFileDescriptor(filePath, options, cacheExtraData) as FileDescriptorWithData
  }

  isEntryHasChanges(filePath: string, cacheExtraData?: IEntryCacheExtraData): boolean {
    if (!cacheExtraData) {
      return this.#fileEntryCache.hasFileChanged(filePath)
    }

    let result = false
    const fileDescriptor = this.getFileDescriptor(filePath, cacheExtraData)
    if ((!fileDescriptor.err || !fileDescriptor.notFound) && fileDescriptor.changed) {
      result = true
    }
    return result
  }

  isEntryExists(filePath: string, cacheExtraData?: IEntryCacheExtraData): boolean {
    const fileDescriptor = this.getFileDescriptor(filePath, cacheExtraData)
    if (fileDescriptor.err || fileDescriptor.notFound || fileDescriptor.changed) {
      return false
    }

    return true
  }

  updateEntry(filePath: string, cacheExtraData?: IEntryCacheExtraData): void {
    const fileDescriptor = this.getFileDescriptor(filePath, cacheExtraData)

    if (!fileDescriptor.err && !fileDescriptor.notFound) {
      setDescriptorMeta(fileDescriptor, {
        extraDataHash: cacheExtraData ? getExtraDataHash(cacheExtraData) : this.#cacheExtraDataHashDefault,
      } as FileDescriptorMetaData)
    }
  }

  removeEntry(
    filePath: string,
    // options?: {
    //   currentWorkingDirectory?: string
    // },
  ): void {
    // this.#fileEntryCache.removeEntry(filePath, options)
    this.#fileEntryCache.removeEntry(filePath)
  }

  deleteCacheFile(): void {
    this.#fileEntryCache.deleteCacheFile()
  }

  destroy(): void {
    this.#fileEntryCache.destroy()
  }

  reconcile(): void {
    this.#fileEntryCache.reconcile()
  }
}

const extraDataHashCache = new WeakMap()
function getExtraDataHash(options: IEntryCacheExtraData): string {
  if (extraDataHashCache.has(options)) {
    return extraDataHashCache.get(options)
  }

  const hash = createHash(`${packageJson.version}_${process.version}_${stringify(options)}`)
  extraDataHashCache.set(options, hash)

  return hash
}

interface FileDescriptorWithData extends FileDescriptor {
  meta: FileDescriptorMetaWithData
}

interface FileDescriptorMetaWithData extends FileDescriptorMeta {
  data?: FileDescriptorMetaData
}

interface FileDescriptorMetaData {
  extraDataHash?: string
}

function getDescriptorMeta(fileDescriptor: FileDescriptor): FileDescriptorMetaWithData {
  return fileDescriptor.meta as FileDescriptorMetaWithData
}

function setDescriptorMeta(fileDescriptor: FileDescriptorWithData, data: FileDescriptorMetaData): void {
  fileDescriptor.meta.data = {
    ...fileDescriptor.meta.data,
    ...data,
  }
}
