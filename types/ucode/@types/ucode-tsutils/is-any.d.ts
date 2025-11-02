type IfAny<T, Y = true, N = false> = 0 extends 1 & T ? Y : N

export type IsAny<T> = IfAny<T>
