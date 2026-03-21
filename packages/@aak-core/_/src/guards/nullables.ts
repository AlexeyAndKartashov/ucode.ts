export function isNullable(arg: unknown): arg is null | undefined {
  return typeof arg === 'undefined' || arg === null
}

export function isNonNullable<T>(arg?: T | null | undefined): arg is T {
  return typeof arg !== 'undefined' && arg !== null
}
