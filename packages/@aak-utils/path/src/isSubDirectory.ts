/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { isAbsolute, relative } from 'pathe'

export function isSubDirectory(parent: string, child: string): boolean {
  const relativePath = relative(parent, child)
  return !!relativePath && !relativePath.startsWith('..') && !isAbsolute(relativePath)
}
