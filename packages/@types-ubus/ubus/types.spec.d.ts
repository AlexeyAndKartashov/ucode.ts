/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { Expects, IsEqual, IsNotEqual, Maybe, Prettify, PrettifyDeep, TStrictEmptyObject, TUnknownObject } from '@aak-core/types'
import type {
  DeclareHandler,
  DeclareHandlerWithAuth,
  IsUbusHandlerEmptyArgsAllowed,
  IsUbusHandlerHasRequiredArgs,
  TEmptyArgs,
  TEmptyRes,
  TUbusHandler,
  TUbusRpcSessionArgs,
  TUnknownArgs,
  TUnknownRes,
  UbusHandler,
  UbusHandlerArgs,
  UbusHandlerRes,
} from './types'

type TArgsTest = Expects<IsNotEqual<TEmptyArgs, TUnknownArgs>, IsNotEqual<TEmptyRes, TUnknownRes>>

type UbusDeclareTest = Expects<
  // IsEqual<DeclareHandler, { args: TUnknownArgs, res: TUnknownRes }>,
  // IsEqual<DeclareHandler, DeclareHandler<TUnknownArgs, TUnknownRes>>,
  IsEqual<DeclareHandler<TUnknownArgs, TUnknownRes>, { args: TUnknownArgs; res: TUnknownRes }>,
  IsEqual<DeclareHandler<null, null>, { args: null; res: null }>,
  IsEqual<DeclareHandler<{}, {}>, { args: {}; res: {} }>,
  IsEqual<DeclareHandler<TUnknownObject, TUnknownObject>, { args: TUnknownObject; res: TUnknownObject }>,
  IsEqual<DeclareHandler<{ arg: string }, { code?: number }>, { args: { arg: string }; res: { code?: number } }>
>

type DeclareHandlerWithAuthTest = Expects<
  // IsEqual<DeclareHandlerWithAuth, { args: TUbusRpcSessionArgs | (TUbusRpcSessionArgs & TUnknownObject); res: TUnknownRes }>,
  IsEqual<
    DeclareHandlerWithAuth<TUnknownArgs, TUnknownRes>,
    {
      args: TUbusRpcSessionArgs | (TUbusRpcSessionArgs & TUnknownObject)
      res: TUnknownRes
    }
  >,
  IsEqual<
    DeclareHandlerWithAuth<TEmptyArgs, TEmptyRes>,
    {
      args: TUbusRpcSessionArgs | (TUbusRpcSessionArgs & TEmptyArgs)
      res: TEmptyRes
    }
  >
>

interface IUbusMock {
  object: {
    empty: {}
    onlyArgs: { args: { arg?: number } }
    onlyRes: { res: { code?: number } }
    // method1: DeclareHandler
    method2: DeclareHandler<null, null>
    method3: DeclareHandler<TUnknownObject, TUnknownObject>
    method4: DeclareHandler<TStrictEmptyObject, TStrictEmptyObject>
    method5: DeclareHandler<{}, {}>
    method6: DeclareHandler<{ arg?: number }, { code?: number }>
    method7: DeclareHandler<{ arg?: number; arg2: boolean }, { code?: number; res: boolean }>
    method8: DeclareHandler<Maybe<{ arg?: number; arg2: boolean }>, Maybe<{ code?: number; res: boolean }>>
    method9: DeclareHandler<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }, { code?: number; res: boolean }>
    method10: DeclareHandler<Maybe<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }>, { code?: number; res: boolean }>
    method11: DeclareHandler<{ arg?: number; arg2: boolean }, { code?: number; res: boolean } | { code: 'string'; res: number }>
    method12:
      | DeclareHandler<{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }>
      | DeclareHandler<{ arg: true; arg2?: boolean }, { code: number; res: number }>
    method13:
      | DeclareHandler<{ arg: false; arg2?: boolean }, { code?: number; res: boolean }>
      | DeclareHandler<{ arg: true; arg2?: boolean }, { code: number; res: number }>
    method14:
      | DeclareHandler<{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }>
      | DeclareHandler<Maybe<{ arg: true; arg2?: boolean }>, { code: number; res: number }>
    method15:
      | DeclareHandler<{ arg?: false; arg2?: boolean }, Maybe<{ code?: number; res: boolean }>>
      | DeclareHandler<Maybe<{ arg: true; arg2?: boolean } | { arg?: string; arg2?: number }>, { code: number; res: number }>
  }
}

// prettier-ignore
type UbusHandlerTest = Expects<
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'empty'>
    >,
    { object: 'object'; name: 'empty'; args: TUnknownArgs; res: TUnknownRes }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'onlyArgs'>
    >,
    {
      object: 'object'
      name: 'onlyArgs'
      args: TEmptyArgs | { arg?: number | null }
      res: TUnknownRes
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'onlyRes'>
    >,
    {
      object: 'object'
      name: 'onlyRes'
      args: TUnknownArgs
      res: { code?: number | null }
    }
  >,
  // IsEqual<UbusHandler<IUbusMock, 'object', 'method1'>, { object: 'object', name: 'method1', args: TEmptyArgs | TUnknownArgs, res: TUnknownRes }>,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method2'>
    >,
    { object: 'object'; name: 'method2'; args: TEmptyArgs; res: TEmptyRes }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method3'>
    >,
    {
      object: 'object'
      name: 'method3'
      args: TUnknownArgs
      res: TUnknownObject
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method4'>
    >,
    {
      object: 'object'
      name: 'method4'
      args: TEmptyArgs
      res: TStrictEmptyObject
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method5'>
    >,
    {
      object: 'object'
      name: 'method5'
      args: TEmptyArgs
      res: TStrictEmptyObject
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method6'>
    >,
    {
      object: 'object'
      name: 'method6'
      args: TEmptyArgs | { arg?: number | null }
      res: { code?: number | null }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method7'>
    >,
    {
      object: 'object'
      name: 'method7'
      args: { arg?: number | null; arg2: boolean }
      res: { code?: number | null; res: boolean }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method8'>
    >,
    {
      object: 'object'
      name: 'method8'
      args: TEmptyArgs | { arg?: number | null | undefined; arg2: boolean }
      res: TEmptyRes | { code?: number | null | undefined; res: boolean }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method9'>
    >,
    {
      object: 'object'
      name: 'method9'
      args: { arg?: number | null; arg2: boolean } | { arg?: string | null; arg2: number }
      res: { code?: number | null; res: boolean }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method10'>
    >,
    {
      object: 'object'
      name: 'method10'
      args: TEmptyArgs | { arg?: number | null; arg2: boolean } | { arg?: string | null; arg2: number }
      res: { code?: number | null; res: boolean }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method11'>
    >,
    {
      object: 'object'
      name: 'method11'
      args: { arg?: number | null; arg2: boolean }
      res: { code?: number | null; res: boolean } | { code: 'string'; res: number }
    }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method12'>
    >,
    | {
        object: 'object'
        name: 'method12'
        args: TEmptyArgs | { arg?: false | null; arg2?: boolean | null }
        res: { code?: number | null; res: boolean }
      }
    | {
        object: 'object'
        name: 'method12'
        args: { arg: true; arg2?: boolean | null }
        res: { code: number; res: number }
      }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method13'>
    >,
    | {
        object: 'object'
        name: 'method13'
        args: { arg: false; arg2?: boolean | null }
        res: { code?: number | null; res: boolean }
      }
    | {
        object: 'object'
        name: 'method13'
        args: { arg: true; arg2?: boolean | null }
        res: { code: number; res: number }
      }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method14'>
    >,
    | {
        object: 'object'
        name: 'method14'
        args: TEmptyArgs | { arg?: false | null; arg2?: boolean | null }
        res: { code?: number | null; res: boolean }
      }
    | {
        object: 'object'
        name: 'method14'
        args: TEmptyArgs | { arg: true; arg2?: boolean | null }
        res: { code: number; res: number }
      }
  >,
  IsEqual<
    PrettifyDeep<
      UbusHandler<IUbusMock, 'object', 'method15'>
    >,
    | {
        object: 'object'
        name: 'method15'
        args: TEmptyArgs | { arg?: false | null; arg2?: boolean | null }
        res: Maybe<{ code?: number | null; res: boolean }>
      }
    | {
        object: 'object'
        name: 'method15'
        args: TEmptyArgs | { arg: true; arg2?: boolean | null } | { arg?: string | null; arg2?: number | null }
        res: { code: number; res: number }
      }
  >
>

// prettier-ignore
type UbusHandlerArgsMocked<MethodName extends keyof IUbusMock['object']> = Prettify<
  UbusHandlerArgs<UbusHandler<IUbusMock, 'object', MethodName>>
>

type UbusHandlerArgsTest = Expects<
  IsEqual<UbusHandlerArgsMocked<'empty'>, TUnknownArgs>,
  IsEqual<UbusHandlerArgsMocked<'onlyArgs'>, TEmptyArgs | { arg?: number | null }>,
  IsEqual<UbusHandlerArgsMocked<'onlyRes'>, TUnknownArgs>,
  // IsEqual<UbusHandlerArgsMocked<'method1'>, TEmptyArgs | TUnknownArgs>,
  IsEqual<UbusHandlerArgsMocked<'method2'>, TEmptyArgs>,
  IsEqual<UbusHandlerArgsMocked<'method3'>, TUnknownArgs>,
  IsEqual<UbusHandlerArgsMocked<'method4'>, TEmptyArgs>,
  IsEqual<UbusHandlerArgsMocked<'method5'>, TEmptyArgs>,
  IsEqual<UbusHandlerArgsMocked<'method6'>, TEmptyArgs | { arg?: number | null }>,
  IsEqual<UbusHandlerArgsMocked<'method7'>, { arg?: number | null; arg2: boolean }>,
  IsEqual<UbusHandlerArgsMocked<'method8'>, TEmptyArgs | { arg?: number | null; arg2: boolean }>,
  IsEqual<UbusHandlerArgsMocked<'method9'>, { arg?: number | null; arg2: boolean } | { arg?: string | null; arg2: number }>,
  IsEqual<UbusHandlerArgsMocked<'method10'>, TEmptyArgs | { arg?: number | null; arg2: boolean } | { arg?: string | null; arg2: number }>,
  IsEqual<UbusHandlerArgsMocked<'method11'>, { arg?: number | null; arg2: boolean }>,
  IsEqual<
    UbusHandlerArgsMocked<'method12'>,
    TEmptyArgs | { arg?: false | null; arg2?: boolean | null } | { arg: true; arg2?: boolean | null }
  >,
  IsEqual<UbusHandlerArgsMocked<'method13'>, { arg: false; arg2?: boolean | null } | { arg: true; arg2?: boolean | null }>,
  IsEqual<
    UbusHandlerArgsMocked<'method14'>,
    TEmptyArgs | { arg?: false | null; arg2?: boolean | null } | { arg: true; arg2?: boolean | null }
  >,
  IsEqual<
    UbusHandlerArgsMocked<'method15'>,
    | TEmptyArgs
    | { arg?: false | null; arg2?: boolean | null }
    | { arg: true; arg2?: boolean | null }
    | { arg?: string | null; arg2?: number | null }
  >
>

// prettier-ignore
type UbusHandlerResMocked<
  MethodName extends keyof IUbusMock['object'],
  Args extends Handler['args'],
  Handler extends TUbusHandler = UbusHandler<IUbusMock, 'object', MethodName>
> = Prettify<
  UbusHandlerRes<
    Handler,
    Args
  >
>

type UbusHandlerResTest = Expects<
  IsEqual<UbusHandlerResMocked<'empty', null>, TUnknownRes>,
  IsEqual<UbusHandlerResMocked<'onlyArgs', null>, TUnknownRes>,
  IsEqual<UbusHandlerResMocked<'onlyRes', null>, { code?: number | null }>,
  // IsEqual<UbusHandlerResMocked<'method1', null>, TUnknownRes>,
  IsEqual<UbusHandlerResMocked<'method2', null>, TEmptyRes>,
  IsEqual<UbusHandlerResMocked<'method3', null>, TUnknownObject>,
  IsEqual<UbusHandlerResMocked<'method4', null>, TStrictEmptyObject>,
  IsEqual<UbusHandlerResMocked<'method5', null>, TStrictEmptyObject>,
  IsEqual<UbusHandlerResMocked<'method6', null>, { code?: number | null }>,
  IsEqual<UbusHandlerResMocked<'method7', { arg2: true }>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method8', null>, { code?: number | null; res: boolean } | null>,
  IsEqual<UbusHandlerResMocked<'method9', { arg2: true }>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method10', null>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method11', { arg2: true }>, { code?: number | null; res: boolean } | { code: 'string'; res: number }>,
  IsEqual<
    UbusHandlerResMocked<'method12', UbusHandlerArgsMocked<'method12'>>,
    { code?: number | null; res: boolean } | { code: number; res: number }
  >,
  IsEqual<UbusHandlerResMocked<'method12', { arg: false }>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method12', { arg: true }>, { code: number; res: number }>,
  IsEqual<
    UbusHandlerResMocked<'method13', UbusHandlerArgsMocked<'method13'>>,
    { code?: number | null; res: boolean } | { code: number; res: number }
  >,
  IsEqual<UbusHandlerResMocked<'method13', { arg: false }>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method13', { arg: true }>, { code: number; res: number }>,
  IsEqual<
    UbusHandlerResMocked<'method14', UbusHandlerArgsMocked<'method14'>>,
    { code?: number | null; res: boolean } | { code: number; res: number }
  >,
  IsEqual<UbusHandlerResMocked<'method14', null>, { code?: number | null; res: boolean } | { code: number; res: number }>,
  IsEqual<UbusHandlerResMocked<'method14', { arg: false }>, { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method14', { arg: true }>, { code: number; res: number }>,
  IsEqual<
    UbusHandlerResMocked<'method15', UbusHandlerArgsMocked<'method15'>>,
    TEmptyRes | { code?: number | null; res: boolean } | { code: number; res: number }
  >,
  IsEqual<UbusHandlerResMocked<'method15', null>, TEmptyRes | { code?: number | null; res: boolean } | { code: number; res: number }>,
  IsEqual<UbusHandlerResMocked<'method15', { arg: false }>, TEmptyRes | { code?: number | null; res: boolean }>,
  IsEqual<UbusHandlerResMocked<'method15', { arg: true }>, { code: number; res: number }>
>

type IsHandlerEmptyArgsAllowedTest = Expects<
  // IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method1'>>, true>,
  // IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method1'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method2'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method2'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method3'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method3'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method4'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method4'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method5'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method5'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method6'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method6'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method7'>>, false>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method7'>>, true>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method8'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method8'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method9'>>, false>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method9'>>, true>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method10'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method10'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method11'>>, false>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method11'>>, true>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method12'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method12'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method13'>>, false>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method13'>>, true>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method14'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method14'>>, false>,
  IsEqual<IsUbusHandlerEmptyArgsAllowed<UbusHandlerArgsMocked<'method15'>>, true>,
  IsEqual<IsUbusHandlerHasRequiredArgs<UbusHandlerArgsMocked<'method15'>>, false>
>
