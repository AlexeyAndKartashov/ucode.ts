import { isAbsolute, relative } from "pathe"

export function isSubDirectory(parent: string, child: string): boolean {
  const relativePath = relative(parent, child)
  return !!relativePath && !relativePath.startsWith('..') && !isAbsolute(relativePath)
}
