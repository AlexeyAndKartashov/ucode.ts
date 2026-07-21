export function isNullable(arg: unknown): arg is null | undefined | void {
  return typeof arg === 'undefined' || arg === null
}

export function isNonNullable<T>(arg?: T | null | undefined | void): arg is T {
  return typeof arg !== 'undefined' && arg !== null
}
