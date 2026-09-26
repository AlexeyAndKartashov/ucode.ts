export function guardNever<T extends never>(arg: T): T {
  return arg
}
