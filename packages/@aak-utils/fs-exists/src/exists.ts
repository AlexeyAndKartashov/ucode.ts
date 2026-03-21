import { access } from 'node:fs/promises'
import { isNodeError } from '@aak-utils/node'

export async function exists(path: string): Promise<boolean> {
  try {
    await access(path)
    return true
  } catch (err) {
    if (isNodeError(err) && err.code === 'ENOENT') {
      return false
    }

    throw err
  }
}
