/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference path="./globals.d.ts" />
import type {
  HasRequiredKeys,
  IsRealObject,
  IsStrictEmptyObject,
  IsUnknown,
  IsUnknownObject,
  Maybe,
  PartialNullableDeep,
  TStrictEmptyObject,
  TUnknownObject,
} from '@aak-core/types'

export type TEmptyArgs = Maybe<TStrictEmptyObject>
export type TUnknownArgs = Maybe<TUnknownObject>
export type TEmptyRes = null
export type TUnknownRes = Maybe<TUnknownObject>

/**
 * Handlers
 */
export interface IUbusHandlerDecl {
  args?: TUnknownArgs
  res?: TUnknownRes
}

/** Define Ubus method (use it on global `IUbusMethods` interface) */
export type DeclareHandler<
  Args extends TUnknownArgs, // = TUnknownArgs,
  Res extends TUnknownRes, // = TUnknownRes,
> = {
  args: Args
  res: Res
}

export type TUbusRpcSessionKey = 'ubus_rpc_session'
// prettier-ignore
export type TUbusRpcSessionArgs = { [k in TUbusRpcSessionKey]: string }

/** Define Ubus method with required `ubus_rpc_session` argument (use it on global `IUbusMethods` interface) */
// prettier-ignore
export type DeclareHandlerWithAuth<
  Args extends TUnknownArgs, // = TUnknownArgs,
  Res extends TUnknownRes, // = TUnknownRes,
> = DeclareHandler<
  TUbusRpcSessionArgs & (Args extends null ? {} : Args),
  Res
>

export type TUbusHandler<
  Object extends PropertyKey = PropertyKey,
  HandlerName extends PropertyKey = PropertyKey,
  Args = unknown,
  Res = unknown,
> = {
  object: Object
  name: HandlerName
  args: Args
  res: Res
}

export type UbusHandler<
  IUbusContainer extends object,
  ObjectName extends keyof IUbusContainer,
  HandlerName extends keyof IUbusContainer[ObjectName] = keyof IUbusContainer[ObjectName],
> =
  ObjectName extends any ?
    HandlerName extends any ?
      IUbusContainer[ObjectName][HandlerName] extends infer HandlerDecl ?
        HandlerDecl extends IUbusHandlerDecl ?
          TUbusHandler<ObjectName, HandlerName, NormalizeHandlerArgs<HandlerDecl['args']>, NormalizeHandlerRes<HandlerDecl['res']>>
        : never
      : never
    : never
  : never

// prettier-ignore
export type NormalizeHandlerArgs<Args> = PartialNullableDeep<
  IsUnknown<Args> extends true
    ? TUnknownArgs
    : null extends Args
      ? TEmptyArgs | Args
      : Args extends object
        ? IsStrictEmptyObject<Args> extends true
          ? TEmptyArgs
          : IsUnknownObject<Args> extends true
            ? TUnknownArgs
            : IsRealObject<Args> extends true
              ? HasRequiredKeys<Args> extends true
                ? Args
                : TEmptyArgs | Args
              : never
        : never
>

// prettier-ignore
export type NormalizeHandlerRes<Res> = PartialNullableDeep<
  IsUnknown<Res> extends true
    ? TUnknownRes
    : null extends Res
      ? TEmptyRes | Res
      : Res extends object
        ? IsStrictEmptyObject<Res> extends true
          ? TStrictEmptyObject
          : IsRealObject<Res> extends true
            ? Res
            : never
          : never
>

export type IsUbusHandlerEmptyArgsAllowed<Args> = TEmptyArgs extends Args ? true : false
export type IsUbusHandlerHasRequiredArgs<Args> = TEmptyArgs extends Args ? false : true

export type UbusHandlerArgs<Handler extends TUbusHandler> = Handler['args']

// prettier-ignore
export type UbusHandlerRes<
  Handler extends TUbusHandler,
  Args extends Handler['args'] = Handler['args'],
> =
  Handler extends any
    ? Args extends Handler['args']
      ? Handler['res']
      : never
    : never

/**
 * Events
 */

export type UbusEventData<Data extends TUnknownArgs> = NormalizeHandlerArgs<Data>
