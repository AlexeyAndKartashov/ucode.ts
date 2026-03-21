import { fileURLToPath } from 'node:url'
import { dirname } from 'node:path'

export function __dirname(meta: ImportMeta): string {
  return meta.dirname ?? dirname(fileURLToPath(meta.url))
}
