/*
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 * SPDX-License-Identifier: Apache-2.0
 */
import { type NodePath } from '@babel/core'

export interface PluginState {
  globalPropertiesAssigmentExpressions: Map<string, NodePath[]>
  globalPropertiesTypes: Map<string, ExprResultNumType>
}

export type ExprResultNumType = true | 'int' | 'double' | 'unknown' | false
