/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Json } from '@aak-core/types'
import path from 'pathe'
import { existsFileSync, getCompressedFilePath, getSourceFilePath, readFile, saveFile, unlinkFile } from './fs.ts'

export type JsonFileOpts = {
  compressed?: boolean
}

export class JsonFile<T extends Json> {
  #filePathSource: string
  #filePathCompressed: string
  #data: T | null = null
  #isCompressed: boolean
  #isLoaded: boolean = false

  static async getInstance<T extends Json>(filePath: string, opts?: JsonFileOpts): Promise<JsonFile<T>> {
    const jsonFile = new JsonFile<T>(filePath, opts)

    await jsonFile.read()

    const targetFile = jsonFile.filePath
    const originFile = jsonFile.isCompressed ? jsonFile.filePathSource : jsonFile.filePathCompressed

    const isTargetExists = existsFileSync(targetFile)
    const isOriginExists = existsFileSync(originFile)

    if (!isTargetExists && isOriginExists) {
      await jsonFile.save()
    }

    return jsonFile
  }

  private constructor(filePath: string, opts?: JsonFileOpts) {
    const file = path.resolve(filePath)

    this.#filePathSource = getSourceFilePath(file)
    this.#filePathCompressed = getCompressedFilePath(file)
    this.#isCompressed = !!opts?.compressed
  }

  get filePathSource(): string {
    return this.#filePathSource
  }

  get filePathCompressed(): string {
    return this.#filePathCompressed
  }
  get isCompressed(): boolean {
    return this.#isCompressed
  }

  get filePath(): string {
    return this.#isCompressed ? this.#filePathCompressed : this.#filePathSource
  }

  get isExists(): boolean {
    // prettier-ignore
    return this.#isCompressed
      ? existsFileSync(this.#filePathCompressed) || existsFileSync(this.#filePathSource)
      : existsFileSync(this.#filePathSource) || existsFileSync(this.#filePathCompressed)
  }

  async read(): Promise<T | null> {
    if (this.#isLoaded) {
      return this.#data
    }

    let content = await readFile(this.filePath)

    if (!content) {
      const altFilePath = this.#isCompressed ? this.#filePathSource : this.#filePathCompressed
      content = await readFile(altFilePath)
    }

    this.#data = content ? JSON.parse(content) : null
    this.#isLoaded = true

    return this.#data
  }

  async save(data?: T): Promise<void> {
    const targetFile = this.filePath
    const originFile = this.#isCompressed ? this.#filePathSource : this.#filePathCompressed

    const dataForSave = typeof data !== 'undefined' ? data : this.#data

    if (dataForSave === null) {
      return
    }

    const stringData = typeof dataForSave === 'string' ? dataForSave : JSON.stringify(dataForSave, null, 2)

    await saveFile(targetFile, stringData)

    this.#data = typeof dataForSave === 'string' ? JSON.parse(stringData) : dataForSave
    this.#isLoaded = true

    if (targetFile !== originFile) {
      unlinkFile(originFile)
    }
  }
}
