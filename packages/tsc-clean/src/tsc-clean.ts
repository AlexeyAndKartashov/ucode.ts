/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import * as ts from 'typescript'
import { isNonNullable, setsDifference, setsIntersection } from '@aak-core/_'
import { isNodeError } from '@aak-utils/node'
import { isSubDirectory, markAsDirectory } from '@aak-utils/path'
import { readdirSync } from 'node:fs'
import { rm } from 'node:fs/promises'
import { cpus } from 'node:os'
import { dirname, join, normalize, resolve, sep } from 'node:path'
import { pMapIterable } from 'p-map'
import type { TsConfigArtifacts, TscCleanEntryResult, TscCleanError, TscCleanOpts } from './types.ts'

export async function tscClean(tsconfigPath: string, opts?: TscCleanOpts): Promise<string[]> {
  const deleted: string[] = []
  const errors: TscCleanError[] = []

  for await (const { entry, error } of tscCleanIterable(tsconfigPath, opts)) {
    if (error) {
      errors.push(error)
    } else {
      deleted.push(entry)
    }
  }

  if (errors.length > 0) {
    throw new AggregateError(errors, `Failed to delete ${errors.length} entries during tsc-clean`)
  }

  return deleted
}

export async function* tscCleanIterable(tsconfigPath: string, opts?: TscCleanOpts): AsyncGenerator<TscCleanEntryResult> {
  const { concurrency = cpus().length } = opts ?? {}

  const entries = collectEntries(tsconfigPath)

  yield* pMapIterable(
    entries,
    async (entry) => {
      const result: TscCleanEntryResult = {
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

          ;(error as TscCleanError).entry = entry
          result.error = error as TscCleanError
        }
      }

      return result
    },
    { concurrency },
  )
}

export function collectEntries(tsconfigPath: string): string[] {
  const artifacts = getTsConfigArtifacts(verifyTsConfig(tsconfigPath))
  return optimizeArtifacts(artifacts)
}

export function verifyTsConfig(tsconfigPath: string): string {
  const absolutePath = resolve(tsconfigPath)

  if (!ts.sys.fileExists(absolutePath)) {
    throw new Error(`tsconfig not found at: ${absolutePath}`)
  }

  return absolutePath
}

export function getTsConfigArtifacts(tsconfigPath: string, isReferenced = false, artifacts: TsConfigArtifacts = {}): TsConfigArtifacts {
  const configPath = resolve(tsconfigPath)
  const projectRoot = dirname(configPath)

  if (typeof artifacts[configPath] !== 'undefined') return artifacts

  artifacts[configPath] = []
  const files = artifacts[configPath]

  const configSourceFile = ts.readJsonConfigFile(configPath, ts.sys.readFile)

  const config = ts.parseJsonSourceFileConfigFileContent(configSourceFile, ts.sys, projectRoot, undefined, configPath)

  config.fileNames.forEach((rootFile) => {
    const outputs = ts.getOutputFileNames(config, rootFile, false)
    outputs.forEach((file) => files.push(normalize(file)))
  })

  const tsBuildInfoFile = getTsBuildInfoFile(configPath, config.options, isReferenced)
  if (tsBuildInfoFile) files.push(normalize(tsBuildInfoFile))

  config.projectReferences?.forEach((ref) => {
    const refPath = normalize(ts.resolveProjectReferencePath(ref))
    Object.assign(artifacts, getTsConfigArtifacts(refPath, true, artifacts))
  })

  return artifacts
}

export function getTsBuildInfoFile(tsconfigPath: string, options: ts.CompilerOptions, isReferenced = false): string | null {
  let buildInfoPath = ts.getTsBuildInfoEmitOutputFilePath(options)

  if (!buildInfoPath && isReferenced) {
    buildInfoPath = ts.getTsBuildInfoEmitOutputFilePath({
      ...options,
      composite: false,
      incremental: true,
      configFilePath: tsconfigPath,
    })
  }

  return buildInfoPath ? normalize(buildInfoPath) : null
}

function canonicalPath(p: string): string {
  return ts.sys.useCaseSensitiveFileNames ? p : p.toLowerCase()
}

export function optimizeArtifacts(artifacts: TsConfigArtifacts): string[] {
  const canonicals = new Map<string, string>()
  function saveCanonicalPath(p: string, isDir = false) {
    const pCanon = canonicalPath(p)
    canonicals.set(pCanon, isDir ? markAsDirectory(p) : p)
    return pCanon
  }
  function getPathFromCanonical(pCanon: string) {
    return canonicals.get(pCanon)
  }

  const artifactsByDir = new Map<string, Set<string>>()

  Object.values(artifacts)
    .flat()
    .forEach((artifactFile) => {
      const artifactFileCanon = saveCanonicalPath(artifactFile)
      saveCanonicalPath(dirname(artifactFile), true)

      const dir = dirname(artifactFileCanon)
      const dirFiles = artifactsByDir.get(dir) ?? new Set<string>()

      dirFiles.add(artifactFileCanon)
      artifactsByDir.set(dir, dirFiles)
    })

  const allDirsSet = new Set<string>()
  const artifactsDirs = Array.from(artifactsByDir.keys())
  artifactsDirs.forEach((artifactsDir) => {
    allDirsSet.add(artifactsDir)

    let artifactsDirParent = dirname(artifactsDir)
    while (!allDirsSet.has(artifactsDirParent) && artifactsDirs.some((item) => isSubDirectory(item, artifactsDirParent))) {
      const artifactsDirParentCanon = saveCanonicalPath(artifactsDirParent, true)
      allDirsSet.add(artifactsDirParentCanon)
      artifactsDirParent = dirname(artifactsDirParent)
    }
  })

  const allDirs = Array.from(allDirsSet).sort((a, b) => {
    const depthA = a.split(sep).length
    const depthB = b.split(sep).length

    if (depthA !== depthB) return depthB - depthA

    return a.localeCompare(b)
  })

  const willBeRemovedDirs = new Set<string>()
  const willBeRemovedDirsFiles = new Set<string>()
  const filesToRemove = new Set<string>()

  allDirs.forEach((dir) => {
    try {
      const entries: string[] = []

      for (const entry of readdirSync(dir, { withFileTypes: true })) {
        const entryPath = join(getPathFromCanonical(dir) ?? dir, entry.name)
        const entryPathCanon = saveCanonicalPath(entryPath, entry.isDirectory())
        entries.push(entryPathCanon)
      }

      const entriesSet = new Set(entries)

      const dirFilesToRemove = setsIntersection(artifactsByDir.get(dir) || new Set<string>(), entriesSet) // only existed files
      dirFilesToRemove.forEach((file) => filesToRemove.add(file))

      const itWillBeEmptyDir = entries.every((entryPath) => filesToRemove.has(entryPath) || willBeRemovedDirs.has(entryPath))
      if (itWillBeEmptyDir) {
        willBeRemovedDirs.add(dir)
        dirFilesToRemove.forEach((file) => willBeRemovedDirsFiles.add(file))
      }
    } catch (err) {
      if (isNodeError(err) && err.code === 'ENOENT') {
        // dir not exists
        return
      }

      throw err
    }
  })

  const files = Array.from(setsDifference(filesToRemove, willBeRemovedDirsFiles))
  const dirs = Array.from(willBeRemovedDirs).filter((dir, _, arr) => {
    return !arr.some((item) => isSubDirectory(item, dir))
  })

  return files
    .concat(dirs)
    .map((p) => getPathFromCanonical(p))
    .filter(isNonNullable)
}
