#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import { getPackages } from '@manypkg/get-packages'
import { findWorkspaceDir } from 'pkg-types'

const showPublic = process.argv.includes('--public')
const showPrivate = process.argv.includes('--private')

const showAll = (showPublic && showPrivate) || (!showPublic && !showPrivate)

const packages = (await getPackages(await findWorkspaceDir())).packages
  .filter((pkg) => {
    if (showAll) return true

    if (showPrivate && pkg.packageJson.private) return true

    if (showPublic && !pkg.packageJson.private) return true

    return false
  })
  .map((pkg) => pkg.packageJson.name)

console.log(packages.join('\n'))
console.warn(packages.length)
