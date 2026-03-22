import type { Maybe, MaybeArray } from '@aak-core/types'
import { formatPath, isNodeError } from '@aak-core/utils-node'
import { isNonNullable } from '@aak-core/_'
import { readFile } from 'node:fs/promises'
import createIgnore, { type Ignore } from 'ignore'
import { dirname } from 'node:path'

type File = URL | string

export type IsIgnoredFn = (file: File) => ReturnType<Ignore['checkIgnore']>

export interface IgnoreRule {
  file?: Maybe<string>
  patterns: MaybeArray<string>
}

export async function createIsIgnored(
  data: {
    patterns?: MaybeArray<Maybe<string>>
    files?: MaybeArray<Maybe<File>>
  } = {},
): Promise<(file: File) => boolean> {
  const patterns = [data.patterns].flat().filter(isNonNullable)
  const files = [data.files].flat().filter(isNonNullable)

  const rules: IgnoreRule[] = [{ patterns }, ...(await Promise.all(files.map(readIgnoreFile))).filter(isNonNullable)]

  const isIgnoredFns = rules.map(createIsIgnoredFn)

  return (file: File) =>
    isIgnoredFns.reduce((result, isIgnored) => {
      const { ignored, unignored } = isIgnored(file)

      return unignored ? false : ignored || result
    }, false)
}

export function createIsIgnoredFn(rule: IgnoreRule): IsIgnoredFn {
  const { file: ignoreFile, patterns: ignorePatterns } = rule
  const ignore = createIgnore({ allowRelativePaths: true }).add(ignorePatterns)
  const cwd = ignoreFile ? dirname(ignoreFile) : null

  return (file: File) =>
    ignore.checkIgnore(
      formatPath(file, {
        cwd,
        type: 'relative',
        compat: 'portable',
      }),
    )
}

export async function readIgnoreFile(file: File): Promise<Maybe<IgnoreRule>> {
  const filePath = formatPath(file, { type: 'absolute', compat: 'portable' })

  try {
    const patterns = await readFile(filePath, 'utf8')
    if (!patterns) return null

    return {
      file: filePath,
      patterns,
    }
  } catch (err) {
    if (!isNodeError(err) || err.code !== 'ENOENT') {
      throw err
    }

    throw new Error(`Unable to read '${file}': ${(err as Error).message}`)
  }
}
