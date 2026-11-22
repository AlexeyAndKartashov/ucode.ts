/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { assertIs, isArray, isFunction, partialPrototypeOf, setPrototypeOf } from 'loudash.ucode'
import { array } from './arrays/array.uc.ts'
import { type TupleArg, type ZoudTuple, tuple } from './arrays/tuple.uc.ts'
import {
  type InferIn,
  type InferOut,
  type ZoudCore,
  ZoudCoreProto,
  _check,
  type _in,
  _out,
  _parse,
  _schema,
  createIssue,
} from './core/core.uc.ts'
import { type ZoudType, invalidZoudTypeMsg, isZoudType } from './core/type.uc.ts'
import { unknown } from './unknown.uc.ts'

const functionName = 'function'
const _input: unique symbol = Symbol('input')
const _output: unique symbol = Symbol('output')

declare module 'zoud.ucode' {
  interface ZoudTypes {
    [functionName]: ZoudFunction
  }
  interface ZoudIssues {
    FUNCTION_INVALID: null
  }
}

export type ZoudFunctionArgInput = ZoudCore<unknown[], unknown[]>
export type ZoudFunctionArgOutput = ZoudCore

export type InferInnerFunctionType<Args extends ZoudFunctionArgInput, Returns extends ZoudFunctionArgOutput> = (
  ...args: ZoudFunctionArgInput extends Args ? never[] : InferOut<Args>
) => InferIn<Returns>
export type InferOuterFunctionType<Args extends ZoudFunctionArgInput, Returns extends ZoudFunctionArgOutput> = (
  ...args: ZoudFunctionArgInput extends Args ? never[] : InferIn<Args>
) => InferOut<Returns>

export interface ZoudFunction<
  I extends ZoudFunctionArgInput = ZoudFunctionArgInput,
  O extends ZoudFunctionArgOutput = ZoudFunctionArgOutput,
> extends ZoudCore<InferOuterFunctionType<I, O>, InferInnerFunctionType<I, O>> {
  readonly name: typeof functionName

  [_input]: I
  [_output]: O

  implement<Self extends ZoudFunction, F extends InferInnerFunctionType<Self[typeof _input], Self[typeof _output]>>(
    this: Self,
    func: F,
  ): (...args: Parameters<InferOut<Self>>) => ReturnType<F> extends ReturnType<InferOut<Self>> ? ReturnType<F> : ReturnType<InferOut<Self>>

  input: typeof inputMethod

  output<Self extends ZoudFunction, NewReturns extends ZoudType>(
    this: Self,
    output: NewReturns,
  ): ZoudFunction<Self[typeof _input], NewReturns>
}

let prototype: ReturnType<typeof getFunctionProto>

function getFunctionProto() {
  return partialPrototypeOf<ZoudFunction>()(ZoudCoreProto)({
    [_check](ctx) {
      assertIs<ZoudFunction>(this)

      const { value } = ctx

      if (!isFunction(value)) {
        ctx.addIssue(
          createIssue('FUNCTION_INVALID', {
            input: value,
          }),
        )
      } else {
        ctx.value = this.implement(value)
      }
    },

    input: input,

    output(output) {
      return functionSchema({ input: this[_input], output })
    },

    implement(fn) {
      assert(isFunction(fn), 'implement() must be called with a function')

      const self = this
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      return function (this: any, ...args) {
        const parsedArgs = self[_input] ? self[_input].parse(args) : args
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = call(fn, this, null, ...(parsedArgs as any))
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        return self[_output] ? (self[_output].parse(result) as any) : result
      }
    },
  })
}

export function functionSchema(): ZoudFunction
export function functionSchema<const In extends ReadonlyArray<ZoudCore>>(params: {
  input: In
}): ZoudFunction<ZoudTuple<In, null>, ZoudFunctionArgOutput>
export function functionSchema<
  const In extends ReadonlyArray<ZoudCore>,
  const Out extends ZoudFunctionArgOutput = ZoudFunctionArgOutput,
>(params: { input: In; output: Out }): ZoudFunction<ZoudTuple<In, null>, Out>
export function functionSchema<const In extends ZoudFunctionArgInput = ZoudFunctionArgInput>(params: {
  input: In
}): ZoudFunction<In, ZoudFunctionArgOutput>
export function functionSchema<const Out extends ZoudFunctionArgOutput = ZoudFunctionArgOutput>(params: {
  output: Out
}): ZoudFunction<ZoudFunctionArgInput, Out>
export function functionSchema<In extends ZoudFunctionArgInput = ZoudFunctionArgInput, Out extends ZoudCore = ZoudCore>(params?: {
  input: In
  output: Out
}): ZoudFunction<In, Out>
export function functionSchema(params?: { input?: ZoudFunctionArgInput | ReadonlyArray<ZoudCore>; output?: ZoudCore }): ZoudFunction {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const inputSchema = isArray(params?.input) ? tuple(params?.input as any) : (params?.input ?? array(unknown()))
  const outputSchema = params?.output ?? unknown()

  assert(inputSchema && isZoudType(inputSchema), invalidZoudTypeMsg(functionName, 'input'))
  assert(outputSchema && isZoudType(outputSchema), invalidZoudTypeMsg(functionName, 'output'))

  prototype ??= getFunctionProto()

  return setPrototypeOf<ZoudFunction>()(prototype)({
    name: functionName,
    [_input]: inputSchema,
    [_output]: outputSchema,
  })
}

function inputMethod<
  Self extends ZoudFunction,
  const Items extends TupleArg,
  const Rest extends ZoudFunctionArgOutput = ZoudFunctionArgOutput,
>(this: Self, args: Items, rest?: Rest): ZoudFunction<ZoudTuple<Items, Rest>, Self[typeof _output]>
function inputMethod<Self extends ZoudFunction, NewArgs extends ZoudFunctionArgInput>(
  this: Self,
  args: NewArgs,
): ZoudFunction<NewArgs, Self[typeof _output]>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function inputMethod<Self extends ZoudFunction>(this: Self, ...args: any[]): ZoudFunction<any, Self[typeof _output]>
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function inputMethod<Self extends ZoudFunction>(this: Self, ...args: any[]): ZoudFunction {
  if (isArray(args[0])) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return functionSchema({ input: tuple(args[0] as any, args[1]), output: this[_output] })
  }

  return functionSchema({ input: args[0], output: this[_output] })
}

const input: typeof inputMethod = inputMethod
