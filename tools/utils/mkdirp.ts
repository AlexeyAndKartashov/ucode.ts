import { mkdir } from 'fs/promises'

const seen = new Set()

export async function mkdirp(pathName: string, cache = true): Promise<void> {
  if (cache && seen.has(pathName)) return

  await mkdir(pathName, { recursive: true })

  cache && seen.add(pathName)
}
