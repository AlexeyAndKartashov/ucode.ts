export function shellquote(s: string): string {
  return `'${replace(s, "'", "'\\''")}'`
}
