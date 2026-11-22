/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { type NodePath, types as t } from '@babel/core'

export interface PreventPluginState {
  zeroVarId?: t.Identifier
  hiddenNumVarIds: Map<string, t.Identifier>
}

export interface RollbackPluginState {
  deoptZeroVars: Set<DeoptZeroVar>
  hiddenNumVars: Set<string>
}

export type DeoptZeroVar = {
  path: NodePath<t.VariableDeclarator>
  id: NodePath<t.Identifier>
  updates: number
}
