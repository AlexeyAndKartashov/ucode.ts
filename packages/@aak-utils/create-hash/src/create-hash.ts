import sdbm from 'sdbm'

export function createHash(source: string): string {
  return String(sdbm(source))
}
