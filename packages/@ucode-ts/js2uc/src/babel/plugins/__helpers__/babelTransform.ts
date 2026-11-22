/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { type BabelUcOptions, babelUc } from '../../babel.ts'

export async function ucTransform(source: string, opts?: BabelUcOptions) {
  return (await babelUc(source, opts))?.code ?? null
}
