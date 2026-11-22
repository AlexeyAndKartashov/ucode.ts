/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

declare const NaN: number
/** `Infinity === 1e309` */
declare const Infinity: number

declare type PropertyKey = string | number | symbol

interface Object {
  // readonly __typename?: unique symbol
}

declare const __typename: unique symbol
interface Function {
  // (...args: any[]): any
  // readonly __typename?: unique symbol
  readonly [__typename]?: unique symbol
}

interface CallableFunction extends Function {}
interface NewableFunction extends Function {}
/**
 * Extracts the type of the 'this' parameter of a function type, or 'unknown' if the function type has no 'this' parameter.
 */
type ThisParameterType<T> = T extends (this: infer U, ...args: never) => any ? U : unknown

/**
 * Removes the 'this' parameter from a function type.
 */
type OmitThisParameter<T> =
  unknown extends ThisParameterType<T> ? T
  : T extends (...args: infer A) => infer R ? (...args: A) => R
  : T

interface SymbolConstructor {
  readonly iterator: unique symbol
}

declare var Symbol: SymbolConstructor

interface IteratorYieldResult<TYield> {
  done?: false
  value: TYield
}

interface IteratorReturnResult<TReturn> {
  done: true
  value: TReturn
}

type IteratorResult<T, TReturn = any> = IteratorYieldResult<T> | IteratorReturnResult<TReturn>
interface Iterator<T, TReturn = any, TNext = any> {
  // NOTE: 'next' is defined using a tuple to ensure we report the correct assignability errors in all places.
  next(...[value]: [] | [TNext]): IteratorResult<T, TReturn>
  return?(value?: TReturn): IteratorResult<T, TReturn>
  throw?(e?: any): IteratorResult<T, TReturn>
}

/**
 * Describes an {@link Iterator} produced by the runtime that inherits from the intrinsic `Iterator.prototype`.
 */
interface IteratorObject<T, TReturn = unknown, TNext = unknown> extends Iterator<T, TReturn, TNext> {
  [Symbol.iterator](): IteratorObject<T, TReturn, TNext>
}

/**
 * Defines the `TReturn` type used for built-in iterators produced by `Array`, `Map`, `Set`, and others.
 * This is `undefined` when `strictBuiltInIteratorReturn` is `true`; otherwise, this is `any`.
 */
type BuiltinIteratorReturn = intrinsic

interface ArrayIterator<T> extends IteratorObject<T, BuiltinIteratorReturn, unknown> {
  [Symbol.iterator](): ArrayIterator<T>
}

declare const __mutable: unique symbol
interface Array<T> {
  [n: number]: T
  [Symbol.iterator](): ArrayIterator<T>
  [__mutable]: true
}

interface ReadonlyArray<T> {
  readonly [n: number]: T
  [Symbol.iterator](): ArrayIterator<T>
}

interface Boolean {
  // readonly __typename?: unique symbol
  readonly [__typename]?: unique symbol
}

interface StringIterator<T> extends IteratorObject<T, BuiltinIteratorReturn, unknown> {
  [Symbol.iterator](): StringIterator<T>
}

interface String {
  [Symbol.iterator](): StringIterator<string>
}

interface Number {
  // readonly __typename?: unique symbol
  readonly [__typename]?: unique symbol
}

interface RegExp {
  // readonly __typename: unique symbol
  readonly [__typename]?: unique symbol
}

interface IStringable {
  tostring(): string
}

type ErrorPrototype = {
  tostring(this: Error, prefix?: string): string
}

interface Error extends ErrorPrototype {
  /** https://github.com/jow-/ucode/blob/54fce497e262d5807f337c831a7e82bc35c5cf1b/vm.c#L83-L90 */
  type: import('@aak-core/types').LiteralUnion<'Syntax error' | 'Runtime error' | 'Type error' | 'Reference error' | 'Error' | 'Exit'>
  message: string
  stacktrace: Array<{
    filename: string
    line: number
    byte: number
    context: string
  }>
}

interface IArguments {
  [Symbol.iterator](): ArrayIterator<any>
}

// for `await import()`
declare var Promise: null
interface Promise<T> {
  // readonly __typename: unique symbol
  readonly [__typename]?: unique symbol
}
interface PromiseConstructor {}

/**
 * Make all properties in T optional
 */
type Partial<T> = {
  [P in keyof T]?: T[P]
}

/**
 * Make all properties in T required
 */
type Required<T> = {
  [P in keyof T]-?: T[P]
}

/**
 * Make all properties in T readonly
 */
type Readonly<T> = {
  readonly [P in keyof T]: T[P]
}

/**
 * From T, pick a set of properties whose keys are in the union K
 */
type Pick<T, K extends keyof T> = {
  [P in K]: T[P]
}

/**
 * Construct a type with a set of properties K of type T
 */
type Record<K extends keyof any, T> = {
  [P in K]: T
}

/**
 * Exclude from T those types that are assignable to U
 */
type Exclude<T, U> = T extends U ? never : T

/**
 * Extract from T those types that are assignable to U
 */
type Extract<T, U> = T extends U ? T : never

/**
 * Construct a type with the properties of T except for those in type K.
 */
type Omit<T, K extends keyof any> = Pick<T, Exclude<keyof T, K>>

/**
 * Exclude null and undefined from T
 */
// type NonNullable<T> = T & {}
type NonNullable<T> = Exclude<T, null | undefined>

/**
 * Obtain the parameters of a function type in a tuple
 */
type Parameters<T extends (...args: any) => any> = T extends (...args: infer P) => any ? P : never

// /**
//  * Obtain the parameters of a constructor function type in a tuple
//  */
// type ConstructorParameters<T extends abstract new (...args: any) => any> = T extends abstract new (...args: infer P) => any ? P : never;

/**
 * Obtain the return type of a function type
 */
type ReturnType<T extends (...args: any) => any> = T extends (...args: any) => infer R ? R : any

// /**
//  * Obtain the return type of a constructor function type
//  */
// type InstanceType<T extends abstract new (...args: any) => any> = T extends abstract new (...args: any) => infer R ? R : any

/**
 * Convert string literal type to uppercase
 */
type Uppercase<S extends string> = intrinsic

/**
 * Convert string literal type to lowercase
 */
type Lowercase<S extends string> = intrinsic

/**
 * Convert first character of string literal type to uppercase
 */
type Capitalize<S extends string> = intrinsic

/**
 * Convert first character of string literal type to lowercase
 */
type Uncapitalize<S extends string> = intrinsic

/**
 * Marker for non-inference type position
 */
type NoInfer<T> = intrinsic

/**
 * Marker for contextual 'this' type
 */
interface ThisType<T> {}
