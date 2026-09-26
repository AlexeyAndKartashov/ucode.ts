import { type NodePath } from '@babel/core'

export interface PluginState {
  globalPropertiesAssigmentExpressions: Map<string, NodePath[]>
  globalPropertiesTypes: Map<string, ExprResultNumType>
}

export type ExprResultNumType = true | 'int' | 'double' | 'unknown' | false
