export function isNonNullable<T>(arg?: T | null | undefined): arg is T {
  return typeof arg !== 'undefined' && arg !== null
}
