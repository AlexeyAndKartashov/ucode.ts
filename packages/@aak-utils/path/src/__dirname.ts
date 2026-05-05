import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export function __dirname(meta: ImportMeta): string {
  return meta.dirname ?? dirname(fileURLToPath(meta.url))
}
