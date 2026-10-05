export type IsFunction<T> = T extends (...args: any[]) => any ? true : false

export type GuardedType<T> = T extends (arg: any, ...rest: any[]) => arg is infer U ? U : never
