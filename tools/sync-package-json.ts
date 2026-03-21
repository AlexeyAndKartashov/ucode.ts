#!/usr/bin/env -S node --experimental-strip-types --disable-warning=ExperimentalWarning

import { getPackages, getPackagesSync } from "@manypkg/get-packages"
import { findPackage, findWorkspaceDir, readPackage, sortPackage, normalizePackage /* updatePackage */ } from 'pkg-types'

const workspaceDir = await findWorkspaceDir()

console.log('workspaceDir', workspaceDir)

const { packages, rootPackage } = await getPackages(workspaceDir)

// console.log('rootPackage', rootPackage)
// console.log('packages', packages, packages.length)


async function updatePackage(id, callback, options = {}) {
  const resolvedPath = await findPackage(id, options);
  const pkg = await readPackage(id, options);
  // const proxy = new Proxy(pkg, {
  //   get(target, prop) {
  //     if (typeof prop === "string" && objectKeys.has(prop) && !Object.hasOwn(target, prop)) {
  //       target[prop] = {};
  //     }
  //     return Reflect.get(target, prop);
  //   }
  // });
  const updated = await callback(pkg) || pkg;
  // await writePackage(resolvedPath, updated);
}

const res = await Promise.all(
  packages.map(pkg => normalizePackage(pkg.packageJson))
)

console.log('res', res)
