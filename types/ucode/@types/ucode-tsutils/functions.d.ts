export type GuardedType<T> = T extends (arg: any, ...rest: any[]) => arg is infer U ? U : never
