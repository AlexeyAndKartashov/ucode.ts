/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ubus/ubus" />
/// <reference types="@types-ucode/ucode" />

/**
 * # Ubus
 *
 * The ubus module allows ucode template scripts to enumerate and invoke ubus procedures.
 *
 * {@link https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/utils/ucode/Makefile#L171-L173 package}
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/ubus.c source}
 *
 */
declare module 'ubus' {
  import type {
    Maybe,
    PartialDeep,
    TStrictEmptyObject,
    TUnknownObject,
    IsUnknown,
    IsRealObject,
    IsStrictEmptyObject,
    HasRequiredKeys,
    Expects,
    IsEqual,
    IsExtends,
    IsNever,
    IsUnknownObject,
    FilterImplicitKeys,
    ExplicitKeys,
    ValueOf,
    StringWithWildcardVariants,
    MatchStringByWildcard,
    Pretty,
    ReportError,
    JoinArray,
    UnionToTuple,
  } from '@ucode-ts/types'
  import type { ErrorAsNumArg, ErrorAsNumReturnType } from '@types-owrt/owrt/types'
  import type {
    IsUbusHandlerEmptyArgsAllowed,
    TEmptyArgs,
    TUbusHandler,
    TUnknownArgs,
    TUnknownRes,
    UbusEventData,
    UbusHandler,
    UbusHandlerArgs,
    UbusHandlerRes,
  } from '@types-ubus/ubus/types'

  // type MaybeOnError<T> = GetUcodeFeature<'mayBeOnErrorUbus'> extends true ? T | null : T
  type NullOnError<T> = T | null

  // get all objects names
  export type TUbusObjects = keyof IUbusMethods | keyof IUbusNotifications
  // fill missing objects names
  export type TUbusMethods = IUbusMethods & Record<Exclude<TUbusObjects, keyof IUbusMethods>, {}>
  export type TUbusNotifications = IUbusNotifications & Record<Exclude<TUbusObjects, keyof IUbusNotifications>, {}>

  const EStatus: {
    STATUS_OK: 0
    STATUS_INVALID_COMMAND: 1
    STATUS_INVALID_ARGUMENT: 2
    STATUS_METHOD_NOT_FOUND: 3
    STATUS_NOT_FOUND: 4
    STATUS_NO_DATA: 5
    STATUS_PERMISSION_DENIED: 6
    STATUS_TIMEOUT: 7
    STATUS_NOT_SUPPORTED: 8
    STATUS_UNKNOWN_ERROR: 9
    STATUS_CONNECTION_FAILED: 10
    STATUS_NO_MEMORY: 11
    STATUS_PARSE_ERROR: 12
    STATUS_SYSTEM_ERROR: 13
  }

  /** "Success" */
  export const STATUS_OK: typeof EStatus.STATUS_OK
  /** "Invalid command" */
  export const STATUS_INVALID_COMMAND: typeof EStatus.STATUS_INVALID_COMMAND
  /** "Invalid argument" */
  export const STATUS_INVALID_ARGUMENT: typeof EStatus.STATUS_INVALID_ARGUMENT
  /** "Method not found" */
  export const STATUS_METHOD_NOT_FOUND: typeof EStatus.STATUS_METHOD_NOT_FOUND
  /** "Not found" */
  export const STATUS_NOT_FOUND: typeof EStatus.STATUS_NOT_FOUND
  /** "No response" */
  export const STATUS_NO_DATA: typeof EStatus.STATUS_NO_DATA
  /** "Permission denied" */
  export const STATUS_PERMISSION_DENIED: typeof EStatus.STATUS_PERMISSION_DENIED
  /** "Request timed out" */
  export const STATUS_TIMEOUT: typeof EStatus.STATUS_TIMEOUT
  /** "Operation not supported" */
  export const STATUS_NOT_SUPPORTED: typeof EStatus.STATUS_NOT_SUPPORTED
  /** "Unknown error" */
  export const STATUS_UNKNOWN_ERROR: typeof EStatus.STATUS_UNKNOWN_ERROR
  /** "Connection failed" */
  export const STATUS_CONNECTION_FAILED: typeof EStatus.STATUS_CONNECTION_FAILED
  /** "Out of memory" */
  export const STATUS_NO_MEMORY: typeof EStatus.STATUS_NO_MEMORY
  /** "Parsing message data failed" */
  export const STATUS_PARSE_ERROR: typeof EStatus.STATUS_PARSE_ERROR
  /** "System error" */
  export const STATUS_SYSTEM_ERROR: typeof EStatus.STATUS_SYSTEM_ERROR
  /** Virtual status code for continuing multi-part replies */
  export const STATUS_CONTINUE: -1
  /** System object access control list identifier */
  export const SYSTEM_OBJECT_ACL: 2

  /**
   * Set or get the global ubus exception handler.
   * If called without arguments, returns current handler.
   * If called with a handler function, sets it as the exception handler.
   */
  export function guard(callback: TExHandler): true
  export function guard(): TExHandler | null
  type TExHandler = (err: Error) => void

  /**
   * Retrieve the last ubus error. Returns error code as integer if numeric is true, otherwise returns formatted error message as string.
   * Returns null if no error occurred.
   */
  export function error<ErrAsNum extends ErrorAsNumArg>(numeric?: ErrAsNum): ErrorAsNumReturnType<ErrAsNum>

  interface IWithError {
    error: typeof error
  }

  /**
   * Establish a connection to the ubus daemon. Returns a connection object that can be used for further ubus operations.
   */
  export function connect(socket?: string | null, timeout?: number | null): NullOnError<IUbusConnection>

  /**
   * Create a ubus channel connection using an existing file descriptor.
   * Used for bidirectional communication over established connections.
   */
  export function open_channel<ObjectName extends keyof TUbusMethods>(
    fd: FdOrHandle,
    cb?: Maybe<
      <
        HandlerName extends keyof TUbusMethods[ObjectName],
        Handler extends UbusHandler<TUbusMethods, ObjectName, HandlerName>,
        HandlerArgs extends UbusHandlerArgs<Handler>,
        HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      >(
        this: IUbusChannel<ObjectName>,
        request: Pretty<
          {
            // args: UbusMethodArgsInfo<ChannelHandler, ChannelHandlerArgs>
            args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
            type?: HandlerName
          } & IUbusRequest<ObjectName, HandlerRes>
        >,
      ) => void
    >,
    disconnect_cb?: Maybe<(this: IUbusConnection) => void>,
    timeout?: number | null,
  ): NullOnError<IUbusChannel<ObjectName>>

  // todo all `IUbusConnection` methods as module consts

  export interface IUbusConnection extends IWithError {
    list(): NullOnError<(keyof TUbusMethods)[]>
    list<ObjectName extends keyof TUbusMethods>(
      objectName: ObjectName,
    ): NullOnError<
      [
        {
          [HandlerName in keyof TUbusMethods[ObjectName]]: Required<{
            [Arg in keyof UbusHandlerArgs<UbusHandler<TUbusMethods, ObjectName, HandlerName>>]: number
          }>
        },
      ]
    >

    call<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      object: ObjectName, // | number,
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [data?: HandlerArgs | null, returnMode?: ReturnMode | null]
        : [data: HandlerArgs, returnMode?: ReturnMode | null]
    ): NullOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    call<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      // prettier-ignore
      args: Pretty<
        & (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            object: ObjectName
            method: MethodName
            return?: ReturnMode | null
            fd?: FdOrHandle | null
            fd_cb?: ((this: IUbusDeferred, fd: number) => void) | null
          }
      >,
    ): NullOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    call(module: number, method: string, data?: TUnknownArgs | null, returnMode?: TConnectionReturnMode | null): NullOnError<TUnknownRes>

    defer<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      object: ObjectName, // todo: | number,
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [data?: HandlerArgs | null, cb?: TConnectionDeferCb<HandlerRes> | null, data_cb?: TConnectionDeferDataCb<HandlerRes> | null]
        : [data: HandlerArgs, cb?: TConnectionDeferCb<HandlerRes> | null, data_cb?: TConnectionDeferDataCb<HandlerRes> | null]
    ): NullOnError<IUbusDeferred>
    defer<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      // prettier-ignore
      args: Pretty<
        & (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            object: ObjectName
            method: MethodName
            cb?: TConnectionDeferCb<HandlerRes> | null
            data_cb?: TConnectionDeferDataCb<HandlerRes> | null
            fd?: FdOrHandle | null
            fd_cb?: ((this: IUbusDeferred, fd: number) => void) | null
          }
      >,
    ): NullOnError<IUbusDeferred>

    publish<const ObjectName extends keyof TUbusMethods>(
      objectName: ObjectName,
      methods: UbusObjectImpl<ObjectName>,
      subscribe_cb?: (this: IUbusObject<ObjectName>) => void,
    ): NullOnError<IUbusObject<ObjectName>>

    remove(arg: IUbusObject<keyof TUbusMethods> | IUbusSubscriber<keyof TUbusNotifications> | IUbusListener): NullOnError<true>

    subscriber<ObjectName extends keyof TUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName>>(
      notify_cb: UbusSubscriberNotifyCallback<ObjectName>,
      remove_cb?: Maybe<(this: ISubscriber, id: number) => void>,
      /** matches by `fnmatch(pattern, path, 0)` */
      subscriptionPatterns?: string[] | null,
    ): NullOnError<ISubscriber>
    subscriber<ObjectName extends keyof TUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName>>(
      notify_cb: null,
      remove_cb: (this: ISubscriber, id: number) => void,
      subscriptionPatterns?: string[] | null,
    ): NullOnError<ISubscriber>

    listener<
      EventName extends keyof IUbusEvents,
      const EventNamesWildcard extends StringWithWildcardVariants<EventName>,
      MatchedEventName extends MatchStringByWildcard<EventName, EventNamesWildcard>,
    >(
      eventTypePattern: EventNamesWildcard,
      cb: (
        this: IUbusListener,
        // prettier-ignore
        ...rest: MatchedEventName extends any
          ? [
              type: MatchedEventName,
              msg: UbusEventData<IUbusEvents[MatchedEventName]>
            ]
          : never
      ) => void,
    ): NullOnError<IUbusListener>

    event<const EventName extends keyof IUbusEvents, EventData extends UbusEventData<IUbusEvents[EventName]>>(
      eventId: EventName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<EventData> extends true
        ? [eventData?: EventData | null]
        : [eventData: EventData]
    ): NullOnError<true>

    disconnect(): true
  }

  export type TConnectionDeferCb<Res> = (this: IUbusDeferred, code: number, res: Res) => void
  export type TConnectionDeferDataCb<Res> = (this: IUbusDeferred, res: Res) => void

  // prettier-ignore
  type UbusSubscriberNotifyCallback<ObjectName extends TUbusObjects, Handlers extends TUbusHandler = UbusHandler<TUbusMethods, ObjectName>> =
    // UnionToIntersection<
    Handlers['res'] extends infer Res
      ? (
        this: IUbusSubscriber<ObjectName>,
        request:
          Handlers extends any
            ? Pretty<{
                type: Handlers['name']
                data: NormalizeUbusHandlerArgsInfo<Handlers['args'], false>
                info: TUbusNotificationRequestInfo
              } & IUbusRequest<ObjectName, Res>>
            : never,
        ) => Handlers['res'] | IUbusDeferred | void // UbusMethodResImpl<Handlers['res']> | IUbusDeferred
      : never
  // >

  export interface IUbusRequest<ObjectName extends keyof TUbusMethods, Res> {
    reply(res: Res, rcode?: number | null): NullOnError<true>

    error(rcode: number): NullOnError<true>

    defer(): NullOnError<true>

    get_fd(): NullOnError<number>

    set_fd(fd: FdOrHandle): NullOnError<true>

    new_channel(
      cb?: Maybe<
        <
          MethodName extends keyof TUbusMethods[ObjectName],
          Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
          HandlerArgs extends UbusHandlerArgs<Handler>,
          HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
        >(
          this: IUbusChannel<ObjectName>,
          request: Pretty<
            {
              type?: MethodName
              args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
            } & IUbusRequest<ObjectName, HandlerRes>
          >,
        ) => void
      >,
      disconnect_cb?: Maybe<(this: IUbusChannel<ObjectName>) => void>,
      timeout?: number | null,
    ): NullOnError<IUbusChannel<ObjectName>>
  }

  export interface IUbusChannel<ObjectName extends keyof TUbusMethods> extends IWithError {
    request<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [data?: HandlerArgs | null, returnMode?: ReturnMode | null]
        : [data: HandlerArgs, returnMode?: ReturnMode | null]
    ): NullOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    request<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      // prettier-ignore
      args: Pretty<
        (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            method: MethodName
            return?: ReturnMode | null
            fd?: FdOrHandle | null
            fd_cb?: ((this: IUbusDeferred, fd: number) => void) | null
          }
      >,
    ): NullOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>

    defer<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [data?: HandlerArgs | null, cb?: TConnectionDeferCb<HandlerRes> | null, data_cb?: TConnectionDeferDataCb<HandlerRes> | null]
        : [data: HandlerArgs, cb?: TConnectionDeferCb<HandlerRes> | null, data_cb?: TConnectionDeferDataCb<HandlerRes> | null]
    ): NullOnError<IUbusDeferred>
    defer<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      // prettier-ignore
      args: Pretty<
        & (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            method: MethodName
            cb?: TConnectionDeferCb<HandlerRes> | null
            data_cb?: TConnectionDeferDataCb<HandlerRes> | null
            fd?: FdOrHandle | null
            fd_cb?: ((this: IUbusDeferred, fd: number) => void) | null
          }
      >,
    ): NullOnError<IUbusDeferred>

    disconnect(): true
  }

  export type TConnectionReturnMode = boolean | 'single' | 'multiple' | 'ignore'

  /** Response by corresponding ReturnMode (for `call`-methods`) */
  // prettier-ignore
  type UbusHandlerResByReturnMode<Res, ReturnMode extends TConnectionReturnMode> =
    IsEqual<ReturnMode, TConnectionReturnMode> extends true
      ? Res
      : ReturnMode extends 'ignore'
        ? null
        : ReturnMode extends 'multiple'
          // wrap not-null to array
          ? (Res extends null ? null : Res[])
          : Res

  type UbusHandlerResByReturnModeTest = Expects<
    IsEqual<UbusHandlerResByReturnMode<{}, TConnectionReturnMode>, {}>,
    IsEqual<UbusHandlerResByReturnMode<{}, 'single'>, {}>,
    IsEqual<UbusHandlerResByReturnMode<null, 'single'>, null>,
    IsEqual<UbusHandlerResByReturnMode<{} | null, 'single'>, {} | null>,
    IsEqual<UbusHandlerResByReturnMode<{}, 'ignore'>, null>,
    IsEqual<UbusHandlerResByReturnMode<null, 'ignore'>, null>,
    IsEqual<UbusHandlerResByReturnMode<{} | null, 'ignore'>, null>,
    IsEqual<UbusHandlerResByReturnMode<{}, 'multiple'>, Array<{}>>,
    IsEqual<UbusHandlerResByReturnMode<null, 'multiple'>, null>,
    IsEqual<UbusHandlerResByReturnMode<{} | null, 'multiple'>, Array<{}> | null>
  >

  export interface IUbusDeferred {
    await(): NullOnError<boolean>

    completed(): boolean

    abort(): NullOnError<boolean>
  }

  const TUbusMsgType: {
    /* initial server message */
    UBUS_MSG_HELLO: 0

    /* generic command response */
    UBUS_MSG_STATUS: 1

    /* data message response */
    UBUS_MSG_DATA: 2

    /* ping request */
    UBUS_MSG_PING: 3

    /* look up one or more objects */
    UBUS_MSG_LOOKUP: 4

    /* invoke a method on a single object */
    UBUS_MSG_INVOKE: 5

    UBUS_MSG_ADD_OBJECT: 6
    UBUS_MSG_REMOVE_OBJECT: 7

    /*
     * subscribe/unsubscribe to object notifications
     * The unsubscribe message is sent from ubusd when
     * the object disappears
     */
    UBUS_MSG_SUBSCRIBE: 8
    UBUS_MSG_UNSUBSCRIBE: 9

    /*
     * send a notification to all subscribers of an object.
     * when sent from the server, it indicates a subscription
     * status change
     */
    UBUS_MSG_NOTIFY: 10

    UBUS_MSG_MONITOR: 11
  }

  export interface IUbusObject<ObjectName extends TUbusObjects> {
    subscribed(): NullOnError<boolean>

    // signature: default
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      type: HandlerName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [
          data?: HandlerArgs | null,
          data_cb?: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void>,
          status_cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
          cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
        ]
        : [
          data: HandlerArgs,
          data_cb?: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void>,
          status_cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
          cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
        ]
    ): NullOnError<INotify>
    // signature: with timeout
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      type: HandlerName,
      // prettier-ignore
      data: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? HandlerArgs | null
        : HandlerArgs,
      data_cb: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void>,
      status_cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      timeout: number,
    ): NullOnError<number>
    // signature: args as named object
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      // prettier-ignore
      args: Pretty<
        & (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            type: HandlerName
            data_cb?: ((this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void) | null
            status_cb?: ((this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void) | null
            cb?: ((this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void) | null
          }>,
    ): NullOnError<INotify>
    // signature: args as named object and timeout
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      // prettier-ignore
      args: Pretty<
        & (
          IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
            ? { data?: HandlerArgs | null }
            : { data: HandlerArgs }
        )
        & {
            type: HandlerName
            data_cb?: ((this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void) | null
            status_cb?: ((this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void) | null
            cb?: ((this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void) | null
            timeout: number
          }>,
    ): NullOnError<number>

    remove(): NullOnError<boolean>
  }

  export interface IUbusNotify {
    completed(): boolean

    abort(): boolean
  }

  export interface IUbusListener {
    remove(): NullOnError<true>
  }

  export interface IUbusSubscriber<ObjectName extends TUbusObjects> {
    subscribe(objectName: ObjectName): NullOnError<true>

    unsubscribe(objectName: ObjectName): NullOnError<true>

    remove(): NullOnError<true>
  }

  /** Normalize args for `request.args` */
  // prettier-ignore
  type NormalizeUbusHandlerArgsInfo<DataArgs, IsPartial extends boolean = true> =
    IsUnknown<DataArgs> extends true
      ? TUnknownObject
      : DataArgs extends null
        ? TStrictEmptyObject
        : DataArgs extends object
          ? IsUnknownObject<DataArgs> extends true
            ? TUnknownObject
            : IsStrictEmptyObject<DataArgs> extends true
              ? TStrictEmptyObject
              : IsRealObject<DataArgs> extends true
                ? IsPartial extends true ? PartialDeep<DataArgs> : DataArgs
                : TStrictEmptyObject
          : TStrictEmptyObject

  type UbusMethodRequestInfo<ObjectName extends keyof TUbusMethods, MethodName extends keyof TUbusMethods[ObjectName]> = {
    acl: {
      user: string
      group: string
      object: ObjectName
    }
    object: {
      id: number
      path?: string
      name: ObjectName
    }
    method: MethodName
  }

  type TUbusNotificationRequestInfo = {
    acl: {
      user: string
      group: string
    }
    object: {
      id: number
    }
  }

  type TUbusNotificationRequestInfoTest = Expects<
    IsExtends<UbusMethodRequestInfo<keyof TUbusMethods, keyof TUbusMethods[keyof TUbusMethods]>, TUbusNotificationRequestInfo>
  >

  /** Object implementation */
  export type UbusObjectImpl<ObjectName extends keyof TUbusMethods> = {
    [MethodName in keyof TUbusMethods[ObjectName]]: UbusMethodImpl<ObjectName, MethodName>
  }

  /** Implementation object's method */
  export type UbusMethodImpl<ObjectName extends keyof TUbusMethods, MethodName extends keyof TUbusMethods[ObjectName]> = _UbusMethodImpl<
    ObjectName,
    MethodName
  >
  type _UbusMethodImpl<
    ObjectName extends keyof TUbusMethods,
    MethodName extends keyof TUbusMethods[ObjectName],
    Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName> = UbusHandler<TUbusMethods, ObjectName, MethodName>,
    HandlerArgs extends UbusHandlerArgs<Handler> = UbusHandlerArgs<Handler>,
    HandlerRes extends UbusHandlerRes<Handler, HandlerArgs> = UbusHandlerRes<Handler, HandlerArgs>,
    ArgsImpl extends UbusMethodArgsImpl<Handler> = UbusMethodArgsImpl<Handler>,
  > = Pretty<
    // prettier-ignore
    (IsOptionalUbusMethodArgsImpl<ArgsImpl> extends true
      ? { args?: ArgsImpl | null }
      : { args: ArgsImpl }
    ) & {
      call: (
        request: Pretty<
          {
            info: UbusMethodRequestInfo<ObjectName, MethodName>
            args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
          } & IUbusRequest<ObjectName, HandlerRes>
        >,
      ) => HandlerRes | void | IUbusDeferred // UbusMethodResImpl<Res> | IUbusDeferred
    }
  >

  type IsOptionalUbusMethodArgsImpl<ArgsImpl extends TUnknownObject> = IsNever<ExplicitKeys<ArgsImpl>>

  // type UbusMethodResImpl<T> = TEmptyRes extends T ? T | void : T

  /** Implementation args definition */
  // prettier-ignore
  type UbusMethodArgsImpl<Handler extends TUbusHandler> = MergeAllProps<
    // filter `null | unknown` from HandlerArgs
    Handler extends any
      ? IsUnknown<Handler['args']> extends true ? never
      : Handler['args'] extends null ? never
      : Handler['args'] extends object ? FilterImplicitKeys<Handler['args']>
      : never
    : never
  > extends infer Result
    // normalize result
    ? Result extends object
      ? IsStrictEmptyObject<Result> extends true
        ? HasRequiredKeys<Result> extends false
          ? TEmptyArgs
          : Result
        : Result
      : never
    : never

  // prettier-ignore
  type MergeAllProps<T extends object> = Pretty<{
    // iterate over all keys of objects union
    [K in (T extends infer U ? keyof U : never)]:
      Exclude<UnionOfValues<T, K>, null | undefined> extends infer V
        ? [V] extends [string] ? UbusMethodArgsImplValue<string>
        : [V] extends [number] ? UbusMethodArgsImplValue<V>
        : [V] extends [boolean] ? UbusMethodArgsImplValue<boolean>
        : [V] extends [ReadonlyArray<unknown>] ? UbusMethodArgsImplValue<[]>
        : [V] extends [object] ? UbusMethodArgsImplValue<object>
        : never
      : never
    }>

  // prettier-ignore
  type UnionOfValues<T extends object, K extends keyof T> =
    T extends infer U
      ? K extends keyof U
        ? U[K]
        : never
      : never

  // prettier-ignore
  type UbusMethodArgsImplValue<T> =
    [T] extends [number] ? UbusMethodArgsImplValueNum<T>
    : T extends string ? TArgImplValueString
    : T extends boolean ? TArgImplValueBoolean
    : T extends ReadonlyArray<unknown> ? TArgImplValueArray
    : T extends object ? TArgImplValueObject
    : never

  type UbusMethodArgsImplValueNum<T extends number> =
    [T] extends [NaN] ? ValueNumErrMsg<T>
    : [T] extends [Int32] ? 32
    : [T] extends [Int64] ? 64
    : [T] extends [Double] ? 0.1
    : [T] extends [{ readonly [__number]: string }] ? ValueNumErrMsg<T>
    : 0.1 | 8 | 16 | 32 | 64

  type ValueNumErrMsg<
    T extends { [__number]: string },
    S = UnionToTuple<PrimaryNumName<T>>,
  > = ReportError<`${JoinArray<S extends string[] ? S : never, ' | '>} is no overlapped with \`0.1\` (double), \`8\` (int8), \`16\` (int16), \`32\` (int32) or \`64\` (int64)`>

  type PrimaryNumName<T> =
    [T] extends [Int32] ? 'Int32'
    : [T] extends [UInt32] ? 'UInt32'
    : [T] extends [NaN] ? 'NaN'
    : [T] extends [Ieee754Int] ? 'Ieee754Int'
    : [T] extends [Int64] ? 'Int64'
    : [T] extends [UInt64] ? 'UInt64'
    : [T] extends [Double] ? 'Double'
    : [T] extends [Int] ? 'Int'
    : [T] extends [Ieee754] ? 'Ieee754'
    : T extends { readonly [__number]: infer Tag extends string } ? Tag
    : never

  type TArgImplValueString = '' | 'string'
  type TArgImplValueBoolean = true
  type TArgImplValueArray = []
  type TArgImplValueObject = TStrictEmptyObject

  type UbusMethodArgsImplValueTest = Expects<
    IsEqual<UbusMethodArgsImplValue<number>, 0.1 | 8 | 16 | 32 | 64>,
    IsEqual<UbusMethodArgsImplValue<Double>, 0.1>,
    IsEqual<UbusMethodArgsImplValue<Ieee754>, ValueNumErrMsg<Ieee754>>,
    IsEqual<UbusMethodArgsImplValue<Ieee754Int>, 64>,
    IsEqual<UbusMethodArgsImplValue<Int32>, 32>,
    IsEqual<UbusMethodArgsImplValue<UInt32>, 64>,
    IsEqual<UbusMethodArgsImplValue<Int64>, 64>,
    IsEqual<UbusMethodArgsImplValue<UInt64>, ValueNumErrMsg<UInt64>>,
    IsEqual<UbusMethodArgsImplValue<string>, TArgImplValueString>,
    IsEqual<UbusMethodArgsImplValue<boolean>, TArgImplValueBoolean>,
    IsEqual<UbusMethodArgsImplValue<[]>, TArgImplValueArray>,
    IsEqual<UbusMethodArgsImplValue<{}>, TArgImplValueObject>,
    IsEqual<UbusMethodArgsImplValue<TUnknownObject>, TArgImplValueObject>,
    IsEqual<UbusMethodArgsImplValue<TStrictEmptyObject>, TArgImplValueObject>
  >
}
