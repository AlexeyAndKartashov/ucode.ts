import type { Maybe, MaybeArray } from '~tsutils'
import { isNodeErrorInstance } from './isNodeErrorInstance.ts'
import { isNonNullable } from './isNonNullable.ts'
import { readFile } from 'node:fs/promises'
import createIgnore from 'ignore'
import { isUrl, isUrlString, toPath } from 'url-or-path'
import { fileURLToPath } from 'node:url'
import path from 'pathe'

export interface IIsIgnoreFunction {
  (checkFile: string | URL): boolean
}

export interface ICreateIgnoredOpts {
  ignore?: string[] | undefined
  ignoreFile?: Array<string | URL> | undefined
}

// todo: order of `ignores` and `ignoreFiles`?
export async function createIsIgnored(options: ICreateIgnoredOpts): Promise<IIsIgnoreFunction> {
  const ignores = [options.ignore].flat().filter(isNonNullable)
  const ignoreFiles = [options.ignoreFile].flat().filter(isNonNullable)

  const rules: Array<{
    ignoreFile: Maybe<string | URL>
    ignores: MaybeArray<string>
  }> = (
    await Promise.all(
      ignoreFiles.map(async (ignoreFile) => {
        const filePath = isUrlString(ignoreFile) ? new URL(ignoreFile) : ignoreFile

        try {
          const content = await readFile(filePath, 'utf8')

          if (!content) return null

          return {
            ignoreFile,
            ignores: content,
          }
        } catch (err) {
          if (!isNodeErrorInstance(err) || err.code !== 'ENOENT') {
            throw err
          }

          throw new Error(`Unable to read '${ignoreFile}': ${(err as Error).message}`)
        }
      }),
    )
  ).filter(isNonNullable)

  rules.push({
    ignoreFile: null,
    ignores,
  })

  const checkIgnoreFunctions = rules.map((rule) => {
    const { ignoreFile, ignores } = rule
    const ignore = createIgnore(/*{ allowRelativePaths: true }*/).add(ignores)

    return (checkFile: string | URL) => ignore.checkIgnore(getRelativePath(checkFile, ignoreFile))
  })

  return (checkFile: string | URL) =>
    checkIgnoreFunctions.some((isIgnored) => {
      const { ignored, unignored } = isIgnored(checkFile)
      return ignored && !unignored
    })
}

function getRelativePath(checkFile: string | URL, ignoreFile?: Maybe<string | URL>): string {
  const ignoreFilePath = ignoreFile ? toPath(ignoreFile) : null
  const filePath = isUrl(checkFile) ? fileURLToPath(checkFile) : path.resolve(checkFile)

  return path.relative(
    // If there's an ignore-path set, the filename must be relative to the
    // ignore path, not the current working directory.
    ignoreFilePath ? path.dirname(ignoreFilePath) : process.cwd(),
    filePath,
  )
}
