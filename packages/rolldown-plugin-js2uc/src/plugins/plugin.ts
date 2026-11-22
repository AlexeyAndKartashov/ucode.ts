/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { PluginObj, PluginPass } from '@babel/core'

export function plugin<State = unknown>(obj: PluginObj<State & PluginPass>): PluginObj<PluginPass> {
  return obj as PluginObj<PluginPass>
}
