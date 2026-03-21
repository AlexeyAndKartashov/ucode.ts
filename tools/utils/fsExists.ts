import { stat } from 'node:fs/promises'
import { isNodeErrorInstance } from './isNodeErrorInstance.ts'

export async function fsExists(path: string): Promise<boolean> {
  try {
    await stat(path)
    return true
  } catch (err) {
    if (isNodeErrorInstance(err) && err.code === 'ENOENT') {
      return false
    }

    throw err
  }
}
