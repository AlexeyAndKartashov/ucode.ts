import type { PluginObj, PluginPass } from '@babel/core'

export function plugin<State = unknown>(obj: PluginObj<State & PluginPass>): PluginObj<PluginPass> {
  return obj as PluginObj<PluginPass>
}
