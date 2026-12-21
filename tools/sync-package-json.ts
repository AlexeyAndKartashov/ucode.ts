#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning
/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { MaybeArray } from '@aak-core/types'
import { isEqual, isNonNullable } from '@aak-core/_'
import { type Package, getPackages } from '@manypkg/get-packages'
import { writeFile } from 'node:fs/promises'
import path from 'pathe'
import { type PackageJson, findWorkspaceDir, normalizePackage } from 'pkg-types'

const noErrorOnWarnings = process.argv.includes('--no-error-on-warnings')
let hasWarnings = false

const { packages, rootPackage } = await getPackages(await findWorkspaceDir())

const rootPkgJson = normalizePackage(rootPackage?.packageJson ?? {})

const PKG_DEFAULTS: Omit<PackageJson, 'repository'> & {
  repository: Exclude<PackageJson['repository'], string>
} = {
  ...rootPkgJson,
  repository:
    typeof rootPkgJson.repository === 'string' ?
      {
        type: rootPkgJson.repository.match(/^([a-z]+)\+/i)?.[1] || 'git',
        url: rootPkgJson.repository,
      }
    : {
        type: 'git',
        url: rootPkgJson.repository?.url || '',
        ...rootPkgJson.repository,
      },
}

// prettier-ignore
await Promise.all(
  [rootPackage, ...packages]
    .filter(isNonNullable)
    .map(updatePackage)
)

if (hasWarnings && !noErrorOnWarnings) {
  process.exit(1)
}

function setupPackage(data: PackageJson, relativePkgDir: string): PackageJson | null | void {
  const isRootPkg = relativePkgDir === '.'

  data.name = data.name ?? getPkgNameByPkgDir(relativePkgDir)

  if (data.name.startsWith('@')) {
    data.publishConfig = {
      access: !data.private && data.publishConfig?.access !== 'restricted' ? 'public' : 'restricted',
      ...data.publishConfig,
    }
  }

  // prettier-ignore
  data.version = !data.version || data.version === '0.0.1'
    ? '1.0.0'
    : data.version

  data.type = data.type || 'commonjs'
  data['sideEffects'] = data['sideEffects'] || false

  if (data.private) {
    if (!isRootPkg) {
      data['engines'] = undefined
      data.packageManager = undefined
    }
  } else {
    data['engines'] = undefined
    const node = PKG_DEFAULTS['engines']?.['node']
    if (node) data['engines'] = { node }

    // Repo
    data.license = !data.license || data.license === 'MIT' ? PKG_DEFAULTS['license'] : data.license
    data.repository = {
      type: 'git',
      url: PKG_DEFAULTS.repository?.url ?? (typeof data.repository === 'string' ? data.repository : data.repository?.url) ?? '',
      directory: isRootPkg ? undefined : relativePkgDir,
    }

    // Peer deps
    // make optional by default
    Object.keys(data.peerDependencies ?? {}).forEach((dep) => {
      data['peerDependenciesMeta'] ??= {}

      if (!data['peerDependenciesMeta'][dep] || typeof data['peerDependenciesMeta'][dep].optional === 'undefined') {
        data['peerDependenciesMeta'][dep] = { optional: true }
      }
    })

    // Scripts
    data.scripts = data.scripts ?? {}

    data.scripts.prepublishOnly =
      ['cleanup', 'check', 'build']
        .map((name) => {
          if (!data.scripts?.[name]) {
            return null
          }

          if (data.scripts?.[name] && data.scripts[name] === 'exit 0') {
            data.scripts[name] = undefined
            return null
          }

          return name
        })
        .filter(isNonNullable)
        .map((name) => `node --run ${name}`)
        .join(' && ') || undefined

    // Keywords
    const keywords: Array<[match: MaybeArray<string | RegExp>, keywords: MaybeArray<string>]> = [
      ['rolldown', 'rolldown'],
      ['rolldown-plugin', ['rolldown-plugin', 'plugin']],
      [/\btsc\b/i, 'typescript'],
      [/\btypes\b/i, 'typescript'],
      ['tsconfig', ['typescript', 'tsconfig']],
      ['json-schema', ['json-schema', 'json schema', 'json', 'schema', 'openapi', 'swagger']],
      ['js2uc', ['openwrt', 'typescript', 'ucode']],
      ['dts4ucm', ['openwrt', 'typescript', 'ucode']],
      ['nftables', 'nftables'],
    ]

    keywords.forEach(([matches, kws]) => {
      const isMatched = [matches]
        .flat()
        .every((m) => (typeof m === 'string' && data.name?.includes(m)) || (m instanceof RegExp && m.test(data?.name ?? '')))

      if (isMatched) {
        data.keywords = [...(data.keywords ?? []), ...[kws].flat()]
      }
    })
  }

  switch (true) {
    case data.name.startsWith('@ucode-ts/'): {
      data.keywords = [...(data.keywords ?? []), 'openwrt', 'typescript', 'ucode']
      break
    }
    case data.name.startsWith('@types-owrt/'): {
      data.keywords = [...(data.keywords ?? []), 'openwrt', 'typescript']
      break
    }
    case data.name.startsWith('@types-ubus/'): {
      data.keywords = [...(data.keywords ?? []), 'openwrt', 'typescript', 'ubus']
      break
    }
    case data.name.startsWith('@types-ucode/'): {
      data.keywords = [...(data.keywords ?? []), 'openwrt', 'typescript', 'ucode']
      break
    }
    case data.name.startsWith('@types-ucode-wizard/'): {
      data.keywords = [...(data.keywords ?? []), 'openwrt', 'typescript', 'ucode']
      break
    }
  }

  if (data.keywords?.length) {
    data.keywords = data.keywords.filter((kw, idx, arr) => arr.indexOf(kw) === idx) // uniq
  }

  if (data.files?.length) {
    data.files = data.files.filter((f, idx, arr) => arr.indexOf(f) === idx) // uniq
  }

  if (!data.private) {
    if (!data.description) {
      console.warn(`${data.name}: "description" is empty`)
      hasWarnings = true
    }
    if (!data.files?.length) {
      console.warn(`${data.name}: "files" is empty`)
      hasWarnings = true
    }
    if (!data.keywords?.length) {
      console.warn(`${data.name}: "keywords" is empty`)
      hasWarnings = true
    }
  }

  return data
}

async function updatePackage(pkg: Package) {
  const updated = setupPackage(structuredClone(pkg.packageJson), path.normalize(pkg.relativeDir))

  await savePkg(pkg, updated)
}

async function savePkg(pkg: Package, updated?: PackageJson | null | void | undefined) {
  const normalized = normalizePackage(updated ?? pkg.packageJson)

  if (!isEqual(pkg.packageJson, normalized)) {
    await writeFile(path.join(pkg.dir, 'package.json'), `${JSON.stringify(normalized, null, 2)}\n`)
  }
}

function getPkgNameByPkgDir(packageDir: string): string {
  if (packageDir.endsWith('package.json')) {
    packageDir = path.dirname(packageDir)
  }

  const dir = path.basename(packageDir)
  const parentDir = path.basename(path.dirname(packageDir))

  // prettier-ignore
  return parentDir.startsWith('@')
    ? `${parentDir}/${dir}`
    : dir
}
