// https://dev.to/jdbar/the-problem-with-handling-node-js-errors-in-typescript-and-the-workaround-m64
export function isNodeErrorInstance<T extends new (...args: any) => Error = ErrorConstructor>(
  value: Error | unknown,
  errorClass?: T,
): value is InstanceType<T> & NodeJS.ErrnoException {
  return value instanceof (errorClass || Error)
}
