/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { dirname } from 'node:path'
import { type NormalizeOptions, type NormalizedPackageJson, type PackageJson, readPackage, readPackageSync } from 'read-pkg'
import { type FindHostPackageJsonOptions, findHostPackageJson, findHostPackageJsonSync } from './findHostPackageJson.ts'

type ResolveHostPackageJsonOptions = FindHostPackageJsonOptions
type ResolveHostPackageJsonOptionsNormalize = FindHostPackageJsonOptions & Omit<NormalizeOptions, 'cwd'>

export type { PackageJson, NormalizedPackageJson }

export async function resolveHostPackageJson(opts?: ResolveHostPackageJsonOptions): Promise<PackageJson | null>
export async function resolveHostPackageJson(opts?: ResolveHostPackageJsonOptionsNormalize): Promise<NormalizedPackageJson | null>
export async function resolveHostPackageJson(
  opts?: ResolveHostPackageJsonOptions | ResolveHostPackageJsonOptionsNormalize,
): Promise<PackageJson | NormalizedPackageJson | null> {
  const packageJsonPath = await findHostPackageJson(opts)
  if (!packageJsonPath) return null

  try {
    return await readPackage({ ...opts, cwd: dirname(packageJsonPath) })
  } catch {
    return null
  }
}

export function resolveHostPackageJsonSync(opts?: ResolveHostPackageJsonOptions): PackageJson | null
export function resolveHostPackageJsonSync(opts?: ResolveHostPackageJsonOptionsNormalize): NormalizedPackageJson | null
export function resolveHostPackageJsonSync(
  opts?: ResolveHostPackageJsonOptions | ResolveHostPackageJsonOptionsNormalize,
): PackageJson | NormalizedPackageJson | null {
  const packageJsonPath = findHostPackageJsonSync(opts)
  if (!packageJsonPath) return null

  try {
    return readPackageSync({ ...opts, cwd: dirname(packageJsonPath) })
  } catch {
    return null
  }
}
