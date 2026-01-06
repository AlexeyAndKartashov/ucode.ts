/// <reference path="globals.d.ts" />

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
    Prettify,
    IsUnknown,
    IsPlainObject,
    IsStrictEmptyObject,
    HasRequiredKeys,
    Expects,
    IsEqual,
    IsExtends,
    FixOptionals,
    IsNever,
    IsUnknownObject,
    FilterImplicitKeys,
    ExplicitKeys,
    ValueOf,
    StringWithWildcardVariants,
    MatchStringByWildcard,
  } from 'ucode-tsutils'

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
  export function guard(): Maybe<TExHandler>
  type TExHandler = (err: Error) => void

  /**
   * Retrieve the last ubus error. Returns error code as integer if numeric is true, otherwise returns formatted error message as string.
   * Returns null if no error occurred.
   */
  export function error(): Maybe<string>
  export function error(numeric?: Maybe<undefined>): Maybe<string>
  export function error(numeric: false): Maybe<string>
  export function error(numeric: true): Maybe<number>
  export function error(numeric?: Maybe<boolean | undefined>): Maybe<string | number>

  type MaybeOnError<T> = IsNever<keyof IUbusReturnTypesForFlatry> extends true ? Maybe<T> : T

  // declare const numeric: boolean | undefined | null
  // const asVoid = error()
  // const asNull = error(null)
  // const asUndefined = error(undefined)
  // const asBoolean = error(numeric as boolean)
  // const asBooleanNullUndefined = error(numeric)
  // const asTrue = error(true)
  // const asFalse = error(false)
  // const asTrueUndefined = error(numeric as true | undefined)
  // const asTrueNull = error(numeric as true | null)
  // const asFalseUndefined = error(numeric as false | undefined)
  // const asFalseNull = error(numeric as false | null)

  // type ErrorTest = Expects<
  //   IsEqual<typeof asVoid, Maybe<string>>,
  //   IsEqual<typeof asNull, Maybe<string>>,
  //   IsEqual<typeof asUndefined, Maybe<string>>,
  //   IsEqual<typeof asBoolean, Maybe<string | number>>,
  //   IsEqual<typeof asBooleanNullUndefined, Maybe<string | number>>,
  //   IsEqual<typeof asTrue, Maybe<number>>,
  //   IsEqual<typeof asFalse, Maybe<string>>,
  //   IsEqual<typeof asTrueUndefined, Maybe<string | number>>,
  //   IsEqual<typeof asTrueNull, Maybe<string | number>>,
  //   IsEqual<typeof asFalseUndefined, Maybe<string | number>>,
  //   IsEqual<typeof asFalseNull, Maybe<string | number>>
  // >

  /**
   * Establish a connection to the ubus daemon. Returns a connection object that can be used for further ubus operations.
   */
  export function connect(socket?: Maybe<string>, timeout?: Maybe<number>): MaybeOnError<IUbusConnection>

  type TFileDescriptor = number | { fileno: () => Maybe<number> }

  /**
   * Create a ubus channel connection using an existing file descriptor.
   * Used for bidirectional communication over established connections.
   */
  export function open_channel<ObjectName extends keyof IUbusMethods>(
    fd: TFileDescriptor,
    cb?: Maybe<
      <
        ChannelMethodName extends keyof IUbusMethods[ObjectName],
        ChannelMethodData extends UbusMethodData<ObjectName, ChannelMethodName>,
        ChannelArgs extends UbusMethodArgs<ChannelMethodData>,
        ChannelRes extends UbusMethodRes<ChannelMethodData, ChannelArgs>,
      >(
        this: IUbusChannel<ObjectName>,
        request: Prettify<
          {
            type?: ChannelMethodName
            args: UbusMethodArgsInfo<ChannelMethodData, ChannelArgs>
          } & IUbusRequest<ObjectName, ChannelRes>
        >,
      ) => void
    >,
    disconnect_cb?: Maybe<(this: IUbusConnection) => void>,
    timeout?: Maybe<number>,
  ): MaybeOnError<IUbusChannel<ObjectName>>

  // todo all `IConnection` methods as module consts

  export type TConnectionDeferCb<Res> = (this: IUbusDeferred, code: number, res: Res) => void
  export type TConnectionDeferDataCb<Res> = (this: IUbusDeferred, res: Res) => void

  interface IWithError {
    error(): Maybe<string>
    error(numeric?: Maybe<undefined>): Maybe<string>
    error(numeric: false): Maybe<string>
    error(numeric: true): Maybe<number>
    error(numeric?: Maybe<boolean | undefined>): Maybe<string | number>
  }

  export interface IUbusConnection extends IWithError {
    list(): MaybeOnError<(keyof IUbusMethods)[]>
    list<ObjectName extends keyof IUbusMethods>(
      objectName: ObjectName,
    ): MaybeOnError<
      [
        {
          [MethodName in keyof IUbusMethods[ObjectName]]: Required<{
            [Arg in keyof UbusMethodArgs<UbusMethodData<ObjectName, MethodName>>]: number
          }>
        },
      ]
    >

    call<
      const ObjectName extends keyof IUbusMethods,
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      const ReturnMode extends TConnectionReturnMode,
      args extends FixOptionals<Args>,
    >(
      object: ObjectName, // | number,
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Args> extends true
        ? [data?: FixOptionals<Maybe<Args>>, returnMode?: Maybe<ReturnMode>]
        : [data: FixOptionals<Args>, returnMode?: Maybe<ReturnMode>]
    ): MaybeOnError<UbusMethodResByReturnMode<Res, ReturnMode>>
    call<
      const ObjectName extends keyof IUbusMethods,
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      args: FixOptionals<
        // prettier-ignore
        (IsUbusMethodEmptyArgsAllowed<Args> extends true
          ? { data?: Args }
          : { data: Args }
        ) & {
          object: ObjectName
          method: MethodName
          return?: ReturnMode
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<UbusMethodResByReturnMode<Res, ReturnMode>>
    call(module: number, method: string, data?: Maybe<TUnknownArgs>, returnMode?: Maybe<TConnectionReturnMode>): MaybeOnError<unknown>

    defer<
      const ObjectName extends keyof IUbusMethods,
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
    >(
      object: ObjectName, // todo: | number,
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Args> extends true
        ? [data?: FixOptionals<Maybe<Args>>, cb?: Maybe<TConnectionDeferCb<Res>>, data_cb?: Maybe<TConnectionDeferDataCb<Res>>]
        : [data: FixOptionals<Args>, cb?: Maybe<TConnectionDeferCb<Res>>, data_cb?: Maybe<TConnectionDeferDataCb<Res>>]
    ): MaybeOnError<IUbusDeferred>
    defer<
      const ObjectName extends keyof IUbusMethods,
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
    >(
      args: FixOptionals<
        // prettier-ignore
        (IsUbusMethodEmptyArgsAllowed<Args> extends true
          ? { data?: Args }
          : { data: Args }
        ) & {
          object: ObjectName
          method: MethodName
          cb?: TConnectionDeferCb<Res>
          data_cb?: TConnectionDeferDataCb<Res>
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<IUbusDeferred>

    publish<const ObjectName extends keyof IUbusMethods>(
      objectName: ObjectName,
      methods: UbusObjectImpl<ObjectName>,
      subscribe_cb?: (this: IUbusObject<ObjectName>) => void,
    ): MaybeOnError<IUbusObject<ObjectName>>

    remove(arg: IUbusSubscriber<keyof IUbusNotifications> | IUbusObject<keyof IUbusMethods> | IUbusListener): MaybeOnError<true>

    subscriber<ObjectName extends keyof IUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName> = IUbusSubscriber<ObjectName>>(
      notify_cb: UbusSubscriberNotifyCallback<ObjectName>,
      remove_cb?: Maybe<(this: ISubscriber, id: number) => void>,
      /** matches by `fnmatch(pattern, path, 0)` */
      subscriptionPatterns?: Maybe<string[]>,
    ): MaybeOnError<ISubscriber>
    subscriber<ObjectName extends keyof IUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName>>(
      notify_cb: null,
      remove_cb: (this: ISubscriber, id: number) => void,
      subscriptionPatterns?: Maybe<string[]>,
    ): MaybeOnError<ISubscriber>

    listener<
      EventNames extends keyof IUbusEvents,
      const EventNamesWildcard extends StringWithWildcardVariants<EventNames>,
      MatchedEvent extends MatchStringByWildcard<EventNames, EventNamesWildcard>,
    >(
      eventTypePattern: EventNamesWildcard,
      cb: (
        this: IUbusListener,
        // prettier-ignore
        ...rest: MatchedEvent extends any
          ? [type: MatchedEvent, msg: IUbusEvents[MatchedEvent]]
          : never
      ) => void,
    ): MaybeOnError<IUbusListener>

    event<const E extends keyof IUbusEvents, Data extends NormalizeUbusMethodDataArgs<IUbusEvents[E]>>(
      eventId: E,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Data> extends true
        ? [eventData?: FixOptionals<Maybe<Data>>]
        : [eventData: FixOptionals<Data>]
    ): MaybeOnError<true>

    disconnect(): true
  }

  // prettier-ignore
  type UbusSubscriberNotifyCallback<ObjectName extends keyof IUbusNotifications, NotifyData extends NotificationData = UbusNotificationData<ObjectName>> =
    // UnionToIntersection<
    NotifyData[3] extends infer Res
      ? (
        this: IUbusSubscriber<ObjectName>,
        request:
          NotifyData extends any
            ? Prettify<{
                type: NotifyData[1]
                data: NormalizeUbusMethodDataArgsInfo<NotifyData[2], false>
                info: TUbusNotificationRequestInfo
              } & IUbusRequest<ObjectName, NormalizeUbusMethodDataRes<Res>>>
            : never,
        ) => NormalizeUbusMethodDataRes<NotifyData[3]> | IUbusDeferred | void // UbusMethodResImpl<NotifyData[3]> | IUbusDeferred
      : never
  // >

  export interface IUbusRequest<ObjectName extends keyof IUbusMethods, Res> {
    reply(res: Res, rcode?: Maybe<number>): MaybeOnError<true>

    error(rcode: number): MaybeOnError<true>

    defer(): MaybeOnError<true>

    get_fd(): MaybeOnError<number>

    set_fd(fd: TFileDescriptor): MaybeOnError<true>

    new_channel(
      cb?: Maybe<
        <
          ChannelMethodName extends keyof IUbusMethods[ObjectName],
          ChannelMethodData extends UbusMethodData<ObjectName, ChannelMethodName>,
          ChannelArgs extends UbusMethodArgs<ChannelMethodData>,
          ChannelRes extends UbusMethodRes<ChannelMethodData, ChannelArgs>,
        >(
          this: IUbusChannel<ObjectName>,
          request: Prettify<
            {
              type?: ChannelMethodName
              args: UbusMethodArgsInfo<ChannelMethodData, ChannelArgs>
            } & IUbusRequest<ObjectName, ChannelRes>
          >,
        ) => void
      >,
      disconnect_cb?: Maybe<(this: IUbusChannel<ObjectName>) => void>,
      timeout?: Maybe<number>,
    ): MaybeOnError<IUbusChannel<ObjectName>>
  }

  export interface IUbusChannel<ObjectName extends keyof IUbusMethods> extends IWithError {
    request<
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Args> extends true
        ? [data?: FixOptionals<Maybe<Args>>, returnMode?: Maybe<ReturnMode>]
        : [data: FixOptionals<Args>, returnMode?: Maybe<ReturnMode>]
    ): MaybeOnError<UbusMethodResByReturnMode<Res, ReturnMode>>
    request<
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      args: FixOptionals<
        // prettier-ignore
        (IsUbusMethodEmptyArgsAllowed<Args> extends true
          ? { data?: Args }
          : { data: Args }
        ) & {
          method: MethodName
          return?: ReturnMode
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<UbusMethodResByReturnMode<Res, ReturnMode>>

    defer<
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
    >(
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Args> extends true
        ? [data?: FixOptionals<Maybe<Args>>, cb?: Maybe<TConnectionDeferCb<Res>>, data_cb?: Maybe<TConnectionDeferDataCb<Res>>]
        : [data: FixOptionals<Args>, cb?: Maybe<TConnectionDeferCb<Res>>, data_cb?: Maybe<TConnectionDeferDataCb<Res>>]
    ): MaybeOnError<IUbusDeferred>
    defer<
      const MethodName extends keyof IUbusMethods[ObjectName],
      MethodData extends UbusMethodData<ObjectName, MethodName>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
    >(
      args: FixOptionals<
        // prettier-ignore
        (IsUbusMethodEmptyArgsAllowed<Args> extends true
          ? { data?: Args }
          : { data: Args }
        ) & {
          method: MethodName
          cb?: TConnectionDeferCb<Res>
          data_cb?: TConnectionDeferDataCb<Res>
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<IUbusDeferred>

    disconnect(): true
  }

  export interface IUbusDeferred {
    await(): MaybeOnError<boolean>

    completed(): boolean

    abort(): MaybeOnError<boolean>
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

  export interface IUbusObject<
    ObjectName extends keyof IUbusMethods,
    NotificationObjectName extends keyof IUbusNotifications = ObjectName extends keyof IUbusNotifications ? ObjectName : never,
    NotificationMethodNames extends keyof IUbusNotifications[NotificationObjectName] = IsNever<NotificationObjectName> extends true ? never
    : keyof IUbusNotifications[NotificationObjectName],
  > {
    subscribed(): MaybeOnError<boolean>

    // signature: default
    notify<
      const MethodName extends NotificationMethodNames,
      MethodData extends UbusMethodData<NotificationObjectName, MethodName, IUbusNotifications>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      INotify extends IUbusNotify,
    >(
      type: MethodName,
      // prettier-ignore
      ...rest: IsUbusMethodEmptyArgsAllowed<Args> extends true
      ? [
        data?: FixOptionals<Maybe<Args>>,
        data_cb?: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: Res) => void>,
        status_cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
        cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      ]
      : [
        data: FixOptionals<Args>,
        data_cb?: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: Res) => void>,
        status_cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
        cb?: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      ]
    ): MaybeOnError<INotify>
    // signature: with timeout
    notify<
      const MethodName extends NotificationMethodNames,
      MethodData extends UbusMethodData<NotificationObjectName, MethodName, IUbusNotifications>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      INotify extends IUbusNotify,
    >(
      type: MethodName,
      data: IsUbusMethodEmptyArgsAllowed<Args> extends true ? FixOptionals<Maybe<Args>> : FixOptionals<Args>,
      data_cb: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: Res) => void>,
      status_cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      timeout: number,
    ): MaybeOnError<number>
    // signature: args as named object
    notify<
      const MethodName extends NotificationMethodNames,
      MethodData extends UbusMethodData<NotificationObjectName, MethodName, IUbusNotifications>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      INotify extends IUbusNotify,
    >(
      args: FixOptionals<{
        type: MethodName
        data: IsUbusMethodEmptyArgsAllowed<Args> extends true ? Maybe<Args> : Args
        data_cb?: (this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: Res) => void
        status_cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
        cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
      }>,
    ): MaybeOnError<INotify>
    // signature: args as named object and timeout
    notify<
      const MethodName extends NotificationMethodNames,
      MethodData extends UbusMethodData<NotificationObjectName, MethodName, IUbusNotifications>,
      const Args extends UbusMethodArgs<MethodData>,
      Res extends UbusMethodRes<MethodData, Args>,
      INotify extends IUbusNotify,
    >(
      args: FixOptionals<{
        type: MethodName
        data: IsUbusMethodEmptyArgsAllowed<Args> extends true ? Maybe<Args> : Args
        data_cb?: (this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: Res) => void
        status_cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
        cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
        timeout: number
      }>,
    ): MaybeOnError<number>

    remove(): MaybeOnError<boolean>
  }

  export interface IUbusNotify {
    completed(): boolean

    abort(): boolean
  }

  export interface IUbusListener {
    remove(): MaybeOnError<true>
  }

  export interface IUbusSubscriber<ObjectName extends keyof IUbusNotifications> {
    subscribe(objectName: ObjectName): MaybeOnError<true>

    unsubscribe(objectName: ObjectName): MaybeOnError<true>

    remove(): MaybeOnError<true>
  }

  /*
   * Types
   */
  export type TEmptyArgs = Maybe<TStrictEmptyObject>
  export type TUnknownArgs = Maybe<TUnknownObject>
  export type TEmptyRes = null
  export type TUnknownRes = Maybe<TUnknownObject>

  type TArgsTest = Expects<IsEqual<TEmptyArgs, TUnknownArgs, false>>

  export type TArgsRes<Args = unknown, Res = unknown> = {
    args: Args
    res: Res
  }

  /** Define Ubus method (use it on global `IUbusMethods` interface) */
  // todo remove `unknown`?
  export type UbusMethod<
    Args extends TUnknownObject | null | unknown = null,
    Res extends TUnknownObject | null | unknown = null,
  > = TArgsRes<Args extends TUnknownObject ? Prettify<Args> : Args, Res extends TUnknownObject ? Prettify<Res> : Res>

  type UbusMethodTest = Expects<
    IsEqual<UbusMethod, TArgsRes<null, null>>,
    IsEqual<UbusMethod<null, null>, TArgsRes<null, null>>,
    IsEqual<UbusMethod<unknown>, TArgsRes<unknown, null>>,
    IsEqual<UbusMethod<null, unknown>, TArgsRes<null, unknown>>,
    IsEqual<UbusMethod<{}, {}>, TArgsRes<{}, {}>>,
    IsEqual<UbusMethod<{ arg: string }, { code?: number }>, TArgsRes<{ arg: string }, { code?: number }>>,
    IsEqual<UbusMethod<number, boolean>, TArgsRes<number, boolean>>
  >

  // todo remove `unknown`?
  export type UbusNotification<
    Args extends TUnknownObject | null | unknown = null,
    Res extends TUnknownObject | null | unknown = null,
  > = UbusMethod<Args, Res>

  type UbusNotificationTest = Expects<IsEqual<UbusMethod, UbusNotification>>

  export type TUbusRpcSessionKey = 'ubus_rpc_session'
  // prettier-ignore
  export type TUbusRpcSessionArgs<IsOptional extends boolean = false> =
    IsOptional extends true
      ? { [k in TUbusRpcSessionKey]?: string }
      : { [k in TUbusRpcSessionKey]: string }

  /** Define Ubus method with required `ubus_rpc_session` argument (use it on global `IUbusMethods` interface) */
  // todo remove `unknown`?
  // prettier-ignore
  export type UbusMethodWithAuth<
    Args extends TUnknownObject | null | unknown = null,
    Res extends TUnknownObject | null | unknown = null,
  > = TArgsRes<
    Prettify<
      TUbusRpcSessionArgs & (
        IsUnknown<Args> extends true
          ? TUnknownObject
          : Args extends null
            ? {}
            : Args
      )
    >,
    IsUnknown<Res> extends true
      ? TUnknownObject
      : Prettify<Res>
  >

  type UbusMethodWithAuthTest = Expects<
    IsEqual<UbusMethodWithAuth, TArgsRes<TUbusRpcSessionArgs, null>>,
    IsEqual<UbusMethodWithAuth<{ asd: boolean }>, TArgsRes<Prettify<TUbusRpcSessionArgs & { asd: boolean }>, null>>
  >

  /** Base type for args/response definition (data) */
  type MethodData<Args = unknown, Res = unknown> = [args: Args, res: Res]
  type NotificationData<Args = unknown, Res = unknown> = [objectName: string, methodName: string, args: Args, res: Res]

  /** Normalize args/response definition */
  // prettier-ignore
  type UbusMethodData<
    ObjectName extends keyof IUbusContainer,
    MethodName extends keyof IUbusContainer[ObjectName],
    IUbusContainer = IUbusMethods,
  > =
    ObjectName extends any
      ? MethodName extends any
        ? IUbusContainer[ObjectName][MethodName] extends infer MethodData
          ? MethodData extends any
            ? [args: UbusMethodDataArgs<MethodData>, res: UbusMethodDataRes<MethodData>]
            : never
          : never
        : never
      : never

  // prettier-ignore
  type UbusNotificationData<ObjectName extends keyof IUbusNotifications> =
    ObjectName extends any
      ? keyof IUbusNotifications[ObjectName] extends infer MethodName
        ? MethodName extends keyof IUbusNotifications[ObjectName]
          ? IUbusNotifications[ObjectName][MethodName] extends infer MethodData
            ? [object: ObjectName, method: MethodName, args: UbusMethodDataArgs<MethodData>, res: UbusMethodDataRes<MethodData>]
            : never
          : never
        : never
      : never

  // prettier-ignore
  type UbusMethodDataArgs<MethodData> =
    MethodData extends { args: infer Args }
      ? IsUnknown<Args> extends true
        ? unknown
        : Args extends TUnknownObject | null
          ? Args
          : null
      : null

  // prettier-ignore
  type UbusMethodDataRes<UbusMethod> =
    UbusMethod extends { res: infer Res }
      ? IsUnknown<Res> extends true
        ? unknown
        : Res extends TUnknownObject | null
          ? Res
          : null
      : null

  interface IUbusMock {
    object: {
      empty: {}
      onlyArgs: { args: { arg?: number } }
      onlyRes: { res: { code?: number } }
      method1: UbusMethod
      method2: UbusMethod<null, null>
      method3: UbusMethod<unknown, unknown>
      method4: UbusMethod<number, number>
      method5: UbusMethod<TUnknownObject, TUnknownObject>
      method6: UbusMethod<TStrictEmptyObject, TStrictEmptyObject>
      method7: UbusMethod<{}, {}>
      method8: UbusMethod<{ arg?: number }, { code?: number }>
      method9: UbusMethod<{ arg?: number; arg2: boolean }, { code?: number; res: boolean }>
      method10: UbusMethod<Maybe<{ arg?: number; arg2: boolean }>, Maybe<{ code?: number; res: boolean }>>
      method11: UbusMethod<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }, { code?: number; res: boolean }>
      method12: UbusMethod<Maybe<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }>, { code?: number; res: boolean }>
      method13: UbusMethod<{ arg?: number; arg2: boolean }, { code?: number; res: boolean } | { code: 'string'; res: number }>
      method14:
        | UbusMethod<{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }>
        | UbusMethod<{ arg: true; arg2?: boolean }, { code: number; res: number }>
      'method14.1':
        | UbusMethod<{ arg: false; arg2?: boolean }, { code?: number; res: boolean }>
        | UbusMethod<{ arg: true; arg2?: boolean }, { code: number; res: number }>
      method15:
        | UbusMethod<{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }>
        | UbusMethod<Maybe<{ arg: true; arg2?: boolean }>, { code: number; res: number }>
      method16:
        | UbusMethod<{ arg?: false; arg2?: boolean }, Maybe<{ code?: number; res: boolean }>>
        | UbusMethod<Maybe<{ arg: true; arg2?: boolean } | { arg?: string; arg2?: number }>, { code: number; res: number }>
    }
  }

  type UbusMethodDataTest = Expects<
    IsEqual<UbusMethodData<'object', 'empty', IUbusMock>, [null, null]>,
    IsEqual<UbusMethodData<'object', 'onlyArgs', IUbusMock>, [{ arg?: number }, null]>,
    IsEqual<UbusMethodData<'object', 'onlyRes', IUbusMock>, [null, { code?: number }]>,
    IsEqual<UbusMethodData<'object', 'method1', IUbusMock>, [null, null]>,
    IsEqual<UbusMethodData<'object', 'method2', IUbusMock>, [null, null]>,
    IsEqual<UbusMethodData<'object', 'method3', IUbusMock>, [unknown, unknown]>,
    IsEqual<UbusMethodData<'object', 'method4', IUbusMock>, [null, null]>,
    IsEqual<UbusMethodData<'object', 'method5', IUbusMock>, [TUnknownObject, TUnknownObject]>,
    IsEqual<UbusMethodData<'object', 'method6', IUbusMock>, [TStrictEmptyObject, TStrictEmptyObject]>,
    IsEqual<UbusMethodData<'object', 'method7', IUbusMock>, [{}, {}]>,
    IsEqual<UbusMethodData<'object', 'method8', IUbusMock>, [{ arg?: number }, { code?: number }]>,
    IsEqual<UbusMethodData<'object', 'method9', IUbusMock>, [{ arg?: number; arg2: boolean }, { code?: number; res: boolean }]>,
    IsEqual<
      UbusMethodData<'object', 'method10', IUbusMock>,
      [Maybe<{ arg?: number; arg2: boolean }>, Maybe<{ code?: number; res: boolean }>]
    >,
    IsEqual<
      UbusMethodData<'object', 'method11', IUbusMock>,
      [{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }, { code?: number; res: boolean }]
    >,
    IsEqual<
      UbusMethodData<'object', 'method12', IUbusMock>,
      [Maybe<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }>, { code?: number; res: boolean }]
    >,
    IsEqual<
      UbusMethodData<'object', 'method13', IUbusMock>,
      [{ arg?: number; arg2: boolean }, { code?: number; res: boolean } | { code: 'string'; res: number }]
    >,
    IsEqual<
      UbusMethodData<'object', 'method14', IUbusMock>,
      [{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }] | [{ arg: true; arg2?: boolean }, { code: number; res: number }]
    >,
    IsEqual<
      UbusMethodData<'object', 'method15', IUbusMock>,
      | [{ arg?: false; arg2?: boolean }, { code?: number; res: boolean }]
      | [Maybe<{ arg: true; arg2?: boolean }>, { code: number; res: number }]
    >,
    IsEqual<
      UbusMethodData<'object', 'method16', IUbusMock>,
      | [{ arg?: false; arg2?: boolean }, Maybe<{ code?: number; res: boolean }>]
      | [Maybe<{ arg: true; arg2?: boolean } | { arg?: string; arg2?: number }>, { code: number; res: number }]
    >
  >

  type UbusMethodDataMocked<MethodName extends keyof IUbusMock['object']> = UbusMethodData<'object', MethodName, IUbusMock>

  /** Normalize args for `call`-methods */
  // prettier-ignore
  type UbusMethodArgs<Data extends MethodData> =
    Data extends [args: infer DataArgs, ...rest: unknown[]]
      ? NormalizeUbusMethodDataArgs<DataArgs>
      : never

  // prettier-ignore
  export type NormalizeUbusMethodDataArgs<DataArgs> =
    IsUnknown<DataArgs> extends true
      ? TUnknownArgs
      : null extends DataArgs
        ? TEmptyArgs | DataArgs
        : DataArgs extends object
          ? IsStrictEmptyObject<DataArgs> extends true
            ? TEmptyArgs
            : DataArgs extends object
              ? IsUnknownObject<DataArgs> extends true
                ? TUnknownArgs
                : IsPlainObject<DataArgs> extends true
                  ? HasRequiredKeys<DataArgs> extends true
                    ? DataArgs // todo Exact ?
                    : TEmptyArgs | DataArgs
                  : TEmptyArgs
              : TEmptyArgs
          : TEmptyArgs

  type UbusMethodArgsMocked<MethodName extends keyof IUbusMock['object']> = UbusMethodArgs<UbusMethodDataMocked<MethodName>>

  type UbusMethodArgsTest = Expects<
    IsEqual<UbusMethodArgsMocked<'method1'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsMocked<'method2'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsMocked<'method3'>, TUnknownArgs>,
    IsEqual<UbusMethodArgsMocked<'method4'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsMocked<'method5'>, TUnknownArgs>,
    IsEqual<UbusMethodArgsMocked<'method6'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsMocked<'method7'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsMocked<'method8'>, TEmptyArgs | { arg?: number }>,
    IsEqual<UbusMethodArgsMocked<'method9'>, { arg?: number; arg2: boolean }>,
    IsEqual<UbusMethodArgsMocked<'method10'>, TEmptyArgs | { arg?: number; arg2: boolean }>,
    IsEqual<UbusMethodArgsMocked<'method11'>, { arg?: number; arg2: boolean } | { arg?: string; arg2: number }>,
    IsEqual<UbusMethodArgsMocked<'method12'>, TEmptyArgs | { arg?: number; arg2: boolean } | { arg?: string; arg2: number }>,
    IsEqual<UbusMethodArgsMocked<'method13'>, { arg?: number; arg2: boolean }>,
    IsEqual<UbusMethodArgsMocked<'method14'>, TEmptyArgs | { arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean }>,
    IsEqual<UbusMethodArgsMocked<'method15'>, TEmptyArgs | { arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean }>,
    IsEqual<
      UbusMethodArgsMocked<'method16'>,
      TEmptyArgs | { arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean } | { arg?: string; arg2?: number }
    >
  >

  /** Normalize response for `call`-methods */
  // // prettier-ignore
  // type UbusMethodRes<Data extends MethodData, ArgsSearch = never> =
  //   Data extends [args: infer DataArgs, res: infer DataRes]
  //     ? IsNever<ArgsSearch> extends true
  //       ? NormalizeUbusMethodDataRes<DataRes>
  //       : ArgsSearch extends NormalizeUbusMethodDataArgs<DataArgs>
  //         ? NormalizeUbusMethodDataRes<DataRes>
  //         : never
  //     : never
  // prettier-ignore
  // type UbusMethodRes<Data extends MethodData, ArgsSearch, ArgsSearchFinal = IsEqual<ArgsSearch, UbusMethodArgs<Data>> extends true ? TEmptyArgs : ArgsSearch> =
  //   Data extends [args: infer DataArgs, res: infer DataRes]
  //     ? ArgsSearchFinal extends NormalizeUbusMethodDataArgs<DataArgs>
  //       ? NormalizeUbusMethodDataRes<DataRes>
  //       : never
  //     : never

  // prettier-ignore
  type UbusMethodRes<
    Data extends MethodData,
    ArgsSearch,
    ArgsSearchFinal =
      IsUbusMethodEmptyArgsAllowed<ArgsSearch> extends true
        ? IsEqual<ArgsSearch, UbusMethodArgs<Data>> extends true
          ? TEmptyArgs
          : ArgsSearch
        : ArgsSearch
  > =
    Data extends [args: infer DataArgs, res: infer DataRes]
      ? ArgsSearchFinal extends NormalizeUbusMethodDataArgs<DataArgs>
        ? NormalizeUbusMethodDataRes<DataRes>
        : never
      : never

  // prettier-ignore
  type NormalizeUbusMethodDataRes<DataRes> =
    IsUnknown<DataRes> extends true
      ? TUnknownRes
      : null extends DataRes
        ? TEmptyRes | DataRes
        : DataRes extends object
          ? IsStrictEmptyObject<DataRes> extends true
            ? TStrictEmptyObject
            : IsPlainObject<DataRes> extends true
              ? DataRes
              : TEmptyRes
          : TEmptyRes

  type UbusMethodResMocked<MethodName extends keyof IUbusMock['object'], ArgsSearch = never> = UbusMethodRes<
    UbusMethodDataMocked<MethodName>,
    ArgsSearch
  >

  type test = UbusMethodResMocked<'method14.1', UbusMethodArgsMocked<'method14.1'>>

  type UbusMethodResTest = Expects<
    IsEqual<UbusMethodResMocked<'method1', null>, TEmptyRes>,
    IsEqual<UbusMethodResMocked<'method2', null>, TEmptyRes>,
    IsEqual<UbusMethodResMocked<'method3', null>, TUnknownRes>,
    IsEqual<UbusMethodResMocked<'method4', null>, TEmptyRes>,
    IsEqual<UbusMethodResMocked<'method5', null>, TUnknownObject>,
    IsEqual<UbusMethodResMocked<'method6', null>, TStrictEmptyObject>,
    IsEqual<UbusMethodResMocked<'method7', null>, TStrictEmptyObject>,
    IsEqual<UbusMethodResMocked<'method8', null>, { code?: number }>,
    IsEqual<UbusMethodResMocked<'method9', { arg2: true }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method10', { arg2: true }>, TEmptyRes | { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method11', { arg2: true }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method11', { arg2: 1234 }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method12', null>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method12', { arg2: true }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method12', { arg2: 1234 }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method13', { arg2: true }>, { code?: number; res: boolean } | { code: 'string'; res: number }>,
    IsEqual<UbusMethodResMocked<'method14', UbusMethodArgsMocked<'method14'>>, { code?: number; res: boolean }>,
    IsEqual<
      UbusMethodResMocked<'method14.1', UbusMethodArgsMocked<'method14.1'>>,
      | {
          code?: number
          res: boolean
        }
      | {
          code: number
          res: number
        }
    >,
    IsEqual<UbusMethodResMocked<'method14', null>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method14', { arg: false }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method14', { arg: true }>, { code: number; res: number }>,
    IsEqual<
      UbusMethodResMocked<'method15', UbusMethodArgsMocked<'method15'>>,
      { code?: number; res: boolean } | { code: number; res: number }
    >,
    IsEqual<UbusMethodResMocked<'method15', null>, { code?: number; res: boolean } | { code: number; res: number }>,
    IsEqual<UbusMethodResMocked<'method15', { arg: false }>, { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method15', { arg: true }>, { code: number; res: number }>,
    IsEqual<
      UbusMethodResMocked<'method16', UbusMethodArgsMocked<'method16'>>,
      TEmptyRes | { code?: number; res: boolean } | { code: number; res: number }
    >,
    IsEqual<UbusMethodResMocked<'method16', null>, TEmptyRes | { code?: number; res: boolean } | { code: number; res: number }>,
    IsEqual<UbusMethodResMocked<'method16', { arg: false }>, TEmptyRes | { code?: number; res: boolean }>,
    IsEqual<UbusMethodResMocked<'method16', { arg: true }>, { code: number; res: number }>,
    IsEqual<UbusMethodResMocked<'method16', { arg: 'string' }>, { code: number; res: number }>
  >

  /** Check if args has required args */
  // prettier-ignore
  // type UbusMethodDataHasRequiredArgs<DataArgs> =
  //   IsUnknown<DataArgs> extends true
  //     ? false
  //     : DataArgs extends null
  //       ? false
  //       : DataArgs extends object
  //         ? IsPlainObject<DataArgs> extends true
  //           ? IsStrictEmptyObject<DataArgs> extends true
  //             ? false
  //             : HasRequiredKeys<DataArgs> extends true
  //               ? true
  //               : false
  //           : false
  //         : false

  type IsUbusMethodEmptyArgsAllowed<Args> = TEmptyArgs extends Args ? true : false
  type IsUbusMethodHasRequiredArgs<Args> = TEmptyArgs extends Args ? false : true

  type IsUbusMethosEmptyArgsAllowedTest = Expects<
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method1'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method1'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method2'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method2'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method3'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method3'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method4'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method4'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method5'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method5'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method6'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method6'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method7'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method7'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method8'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method8'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method9'>>, false>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method9'>>, true>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method10'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method10'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method11'>>, false>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method11'>>, true>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method12'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method12'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method13'>>, false>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method13'>>, true>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method14'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method14'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method15'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method15'>>, false>,
    IsEqual<IsUbusMethodEmptyArgsAllowed<UbusMethodArgsMocked<'method16'>>, true>,
    IsEqual<IsUbusMethodHasRequiredArgs<UbusMethodArgsMocked<'method16'>>, false>
  >

  type TConnectionReturnMode = boolean | 'single' | 'multiple' | 'ignore'

  /** Response by corresponding ReturnMode (for `call`-methods`) */
  // prettier-ignore
  type UbusMethodResByReturnMode<Res, ReturnMode extends TConnectionReturnMode> =
    TConnectionReturnMode extends ReturnMode
      ? Res
      : ReturnMode extends 'ignore'
        ? null
        : ReturnMode extends 'multiple'
          ? WrapNonNullableToArray<Res>
          : Res

  type WrapNonNullableToArray<T> = T extends null ? null : T[]

  type UbusMethodResByReturnModeTest = Expects<
    IsEqual<UbusMethodResByReturnMode<{}, TConnectionReturnMode>, {}>,
    IsEqual<UbusMethodResByReturnMode<{}, 'single'>, {}>,
    IsEqual<UbusMethodResByReturnMode<null, 'single'>, null>,
    IsEqual<UbusMethodResByReturnMode<{} | null, 'single'>, {} | null>,
    IsEqual<UbusMethodResByReturnMode<{}, 'ignore'>, null>,
    IsEqual<UbusMethodResByReturnMode<null, 'ignore'>, null>,
    IsEqual<UbusMethodResByReturnMode<{} | null, 'ignore'>, null>,
    IsEqual<UbusMethodResByReturnMode<{}, 'multiple'>, Array<{}>>,
    IsEqual<UbusMethodResByReturnMode<null, 'multiple'>, null>,
    IsEqual<UbusMethodResByReturnMode<{} | null, 'multiple'>, Array<{}> | null>
  >

  /** Normalize args for `request.args` */
  // prettier-ignore
  type UbusMethodArgsInfo<Data extends MethodData, ArgsSearch = never> = Prettify<
    Data extends [args: infer DataArgs, ...rest: unknown[]]
      ? IsNever<ArgsSearch> extends true
        ? NormalizeUbusMethodDataArgsInfo<DataArgs>
        : ArgsSearch extends NormalizeUbusMethodDataArgs<DataArgs>
          ? NormalizeUbusMethodDataArgsInfo<DataArgs>
          : never
      : never
  >

  // prettier-ignore
  type NormalizeUbusMethodDataArgsInfo<DataArgs, IsPartial extends boolean = true> =
    IsUnknown<DataArgs> extends true
      ? TUnknownObject
      : DataArgs extends null
        ? TStrictEmptyObject
        : DataArgs extends object
          ? IsUnknownObject<DataArgs> extends true
            ? TUnknownObject
            : IsStrictEmptyObject<DataArgs> extends true
              ? TStrictEmptyObject
              : IsPlainObject<DataArgs> extends true
                ? IsPartial extends true ? PartialDeep<DataArgs> : DataArgs
                : TStrictEmptyObject
          : TStrictEmptyObject

  type UbusMethodArgsInfoTest = Expects<
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method1'>>, TStrictEmptyObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method2'>>, TStrictEmptyObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method3'>>, TUnknownObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method4'>>, TStrictEmptyObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method5'>>, TUnknownObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method6'>>, TStrictEmptyObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method7'>>, TStrictEmptyObject>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method8'>>, PartialDeep<{ arg?: number }>>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method9'>>, PartialDeep<{ arg?: number; arg2: boolean }>>,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method10'>>, TStrictEmptyObject | PartialDeep<{ arg?: number; arg2: boolean }>>,
    IsEqual<
      UbusMethodArgsInfo<UbusMethodDataMocked<'method11'>>,
      PartialDeep<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }>
    >,
    IsEqual<
      UbusMethodArgsInfo<UbusMethodDataMocked<'method12'>>,
      TStrictEmptyObject | PartialDeep<{ arg?: number; arg2: boolean } | { arg?: string; arg2: number }>
    >,
    IsEqual<UbusMethodArgsInfo<UbusMethodDataMocked<'method13'>>, PartialDeep<{ arg?: number; arg2: boolean }>>,
    IsEqual<
      UbusMethodArgsInfo<UbusMethodDataMocked<'method14'>>,
      PartialDeep<{ arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean }>
    >,
    IsEqual<
      UbusMethodArgsInfo<UbusMethodDataMocked<'method15'>>,
      TStrictEmptyObject | PartialDeep<{ arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean }>
    >,
    IsEqual<
      UbusMethodArgsInfo<UbusMethodDataMocked<'method16'>>,
      TStrictEmptyObject | PartialDeep<{ arg?: false; arg2?: boolean } | { arg: true; arg2?: boolean } | { arg?: string; arg2?: number }>
    >
  >

  type TUbusMethodRequestInfo<ObjectName extends keyof IUbusMethods, MethodName extends keyof IUbusMethods[ObjectName]> = {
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
    IsExtends<TUbusMethodRequestInfo<keyof IUbusMethods, keyof IUbusMethods[keyof IUbusMethods]>, TUbusNotificationRequestInfo>
  >

  /** Object implementation */
  export type UbusObjectImpl<TObjectName extends keyof IUbusMethods> = {
    [TMethodName in keyof IUbusMethods[TObjectName]]: UbusMethodImpl<TObjectName, TMethodName>
  }

  /** Implementation object's method */
  export type UbusMethodImpl<
    ObjectName extends keyof IUbusMethods,
    MethodName extends keyof IUbusMethods[ObjectName],
    MethodData extends UbusMethodData<ObjectName, MethodName> = UbusMethodData<ObjectName, MethodName>,
    Args extends UbusMethodArgs<MethodData> = UbusMethodArgs<MethodData>,
    Res extends UbusMethodRes<MethodData, Args> = UbusMethodRes<MethodData, Args>,
  > = Prettify<
    // prettier-ignore
    (IsOptionalUbusMethodArgsImpl<MethodData> extends true
      ? { args?: UbusMethodArgsImpl<MethodData> }
      : { args: UbusMethodArgsImpl<MethodData> }
    ) & {
      call: (
        request: Prettify<
          {
            info: TUbusMethodRequestInfo<ObjectName, MethodName>
            args: UbusMethodArgsInfo<MethodData, Args>
          } & IUbusRequest<ObjectName, Res>
        >,
      ) => Res | void | IUbusDeferred // UbusMethodResImpl<Res> | IUbusDeferred
    }
  >

  type UbusMethodResImpl<T> = TEmptyRes extends T ? T | void : T

  /** Implementation args definition */
  // prettier-ignore
  type UbusMethodArgsImpl<Data extends MethodData> = MergeAllProps<
    // filter `null | unknown` from DataArgs
    Data extends [infer DataArgs, ...rest: unknown[]]
      ? IsUnknown<DataArgs> extends true
        ? never
        : DataArgs extends null
          ? never
          : DataArgs extends object
            ? FilterImplicitKeys<DataArgs>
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
  type MergeAllProps<T extends object> = Prettify<{
    // iterate over all keys of objects union
    [K in (T extends infer U ? keyof U : never)]: Required<Exclude<UnionOfValues<T, K>, null | undefined>> extends infer V
      ? [V] extends [string]
        ? UbusMethodArgsImplValue<string>
        : [V] extends [number]
          ? UbusMethodArgsImplValue<number>
          : [V] extends [boolean]
            ? UbusMethodArgsImplValue<boolean>
              : [V] extends [ReadonlyArray<unknown>]
              ? UbusMethodArgsImplValue<[]>
                : [V] extends [object]
                  ? UbusMethodArgsImplValue<object>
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
    T extends number
      ? TArgImplValueNumber
      : T extends string
        ? TArgImplValueString
        : T extends boolean
          ? TArgImplValueBoolean
          : T extends ReadonlyArray<unknown>
            ? TArgImplValueArray
            : T extends object
              ? TArgImplValueObject
              : never

  type TArgImplValueNumber = 0.1 | 8 | 16 | 32 | 64
  type TArgImplValueString = '' | 'string'
  type TArgImplValueBoolean = true
  type TArgImplValueArray = []
  type TArgImplValueObject = TStrictEmptyObject

  type UbusMethodArgsImplValueTest = Expects<
    IsEqual<UbusMethodArgsImplValue<number>, TArgImplValueNumber>,
    IsEqual<UbusMethodArgsImplValue<string>, TArgImplValueString>,
    IsEqual<UbusMethodArgsImplValue<boolean>, TArgImplValueBoolean>,
    IsEqual<UbusMethodArgsImplValue<[]>, TArgImplValueArray>,
    IsEqual<UbusMethodArgsImplValue<{}>, TArgImplValueObject>,
    IsEqual<UbusMethodArgsImplValue<TUnknownObject>, TArgImplValueObject>,
    IsEqual<UbusMethodArgsImplValue<TStrictEmptyObject>, TArgImplValueObject>
  >

  type IsOptionalUbusMethodArgsImpl<Data extends MethodData> = IsNever<ExplicitKeys<UbusMethodArgsImpl<Data>>>

  type UbusMethodArgsImplOptionalTest = Expects<
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method1'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method2'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method3'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method4'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method5'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method6'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method7'>>, true>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method8'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method9'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method10'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method11'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method12'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method13'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method14'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method15'>>, false>,
    IsEqual<IsOptionalUbusMethodArgsImpl<UbusMethodDataMocked<'method16'>>, false>
  >

  type UbusMethodArgsImplMocked<MethodName extends keyof IUbusMock['object']> = UbusMethodArgsImpl<UbusMethodDataMocked<MethodName>>

  type UbusMethodArgsImplTest = Expects<
    IsEqual<UbusMethodArgsImplMocked<'method1'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method2'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method3'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method4'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method5'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method6'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method7'>, TEmptyArgs>,
    IsEqual<UbusMethodArgsImplMocked<'method8'>, { arg: TArgImplValueNumber }>,
    IsEqual<UbusMethodArgsImplMocked<'method9'>, { arg: TArgImplValueNumber; arg2: TArgImplValueBoolean }>,
    IsEqual<UbusMethodArgsImplMocked<'method10'>, { arg: TArgImplValueNumber; arg2: TArgImplValueBoolean }>,
    IsEqual<UbusMethodArgsImplMocked<'method11'>, { arg: never; arg2: never }>,
    IsEqual<UbusMethodArgsImplMocked<'method12'>, { arg: never; arg2: never }>,
    IsEqual<UbusMethodArgsImplMocked<'method13'>, { arg: TArgImplValueNumber; arg2: TArgImplValueBoolean }>,
    IsEqual<UbusMethodArgsImplMocked<'method14'>, { arg: TArgImplValueBoolean; arg2: TArgImplValueBoolean }>,
    IsEqual<UbusMethodArgsImplMocked<'method15'>, { arg: TArgImplValueBoolean; arg2: TArgImplValueBoolean }>,
    IsEqual<UbusMethodArgsImplMocked<'method16'>, { arg: never; arg2: never }>
  >
}
