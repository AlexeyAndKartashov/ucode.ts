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
    Prettify,
    IsUnknown,
    IsRealObject,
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

  type MaybeOnError<T> = GetUcodeFeature<'mayBeOnError'> extends true ? Maybe<T> : T

  // get all objects names
  export type TUbusObjects = keyof IUbusMethods | keyof IUbusNotifications
  // fill missing objects names
  export type TUbusMethods = IUbusMethods & Record<Exclude<TUbusObjects, keyof IUbusMethods>, {}>
  export type TUbusNotifications = IUbusNotifications & Record<Exclude<TUbusObjects, keyof IUbusNotifications>, {}>

  export const EStatus: {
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
  export function error<ErrAsNum extends ErrorAsNumArg>(numeric?: ErrAsNum): ErrorAsNumReturnType<ErrAsNum>

  interface IWithError {
    erro: typeof error
  }

  /**
   * Establish a connection to the ubus daemon. Returns a connection object that can be used for further ubus operations.
   */
  export function connect(socket?: Maybe<string>, timeout?: Maybe<number>): MaybeOnError<IUbusConnection>

  type TFileDescriptor = number | { fileno: () => Maybe<number> }

  /**
   * Create a ubus channel connection using an existing file descriptor.
   * Used for bidirectional communication over established connections.
   */
  export function open_channel<ObjectName extends keyof TUbusMethods>(
    fd: TFileDescriptor,
    cb?: Maybe<
      <
        HandlerName extends keyof TUbusMethods[ObjectName],
        Handler extends UbusHandler<TUbusMethods, ObjectName, HandlerName>,
        HandlerArgs extends UbusHandlerArgs<Handler>,
        HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      >(
        this: IUbusChannel<ObjectName>,
        request: Prettify<
          {
            // args: UbusMethodArgsInfo<ChannelHandler, ChannelHandlerArgs>
            args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
            type?: HandlerName
          } & IUbusRequest<ObjectName, HandlerRes>
        >,
      ) => void
    >,
    disconnect_cb?: Maybe<(this: IUbusConnection) => void>,
    timeout?: Maybe<number>,
  ): MaybeOnError<IUbusChannel<ObjectName>>

  // todo all `IConnection` methods as module consts

  export interface IUbusConnection extends IWithError {
    list(): MaybeOnError<(keyof TUbusMethods)[]>
    list<ObjectName extends keyof TUbusMethods>(
      objectName: ObjectName,
    ): MaybeOnError<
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
        ? [data?: Maybe<HandlerArgs>, returnMode?: Maybe<ReturnMode>]
        : [data: HandlerArgs, returnMode?: Maybe<ReturnMode>]
    ): MaybeOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    call<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          object: ObjectName
          method: MethodName
          return?: ReturnMode
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    call(module: number, method: string, data?: Maybe<TUnknownArgs>, returnMode?: Maybe<TConnectionReturnMode>): MaybeOnError<TUnknownRes>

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
        ? [data?: FixOptionals<Maybe<HandlerArgs>>, cb?: Maybe<TConnectionDeferCb<HandlerRes>>, data_cb?: Maybe<TConnectionDeferDataCb<HandlerRes>>]
        : [data: FixOptionals<HandlerArgs>, cb?: Maybe<TConnectionDeferCb<HandlerRes>>, data_cb?: Maybe<TConnectionDeferDataCb<HandlerRes>>]
    ): MaybeOnError<IUbusDeferred>
    defer<
      const ObjectName extends keyof TUbusMethods,
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          object: ObjectName
          method: MethodName
          cb?: TConnectionDeferCb<HandlerRes>
          data_cb?: TConnectionDeferDataCb<HandlerRes>
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<IUbusDeferred>

    publish<const ObjectName extends keyof TUbusMethods>(
      objectName: ObjectName,
      methods: UbusObjectImpl<ObjectName>,
      subscribe_cb?: (this: IUbusObject<ObjectName>) => void,
    ): MaybeOnError<IUbusObject<ObjectName>>

    remove(arg: IUbusObject<keyof TUbusMethods> | IUbusSubscriber<keyof TUbusNotifications> | IUbusListener): MaybeOnError<true>

    subscriber<ObjectName extends keyof TUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName>>(
      notify_cb: UbusSubscriberNotifyCallback<ObjectName>,
      remove_cb?: Maybe<(this: ISubscriber, id: number) => void>,
      /** matches by `fnmatch(pattern, path, 0)` */
      subscriptionPatterns?: Maybe<string[]>,
    ): MaybeOnError<ISubscriber>
    subscriber<ObjectName extends keyof TUbusNotifications, ISubscriber extends IUbusSubscriber<ObjectName>>(
      notify_cb: null,
      remove_cb: (this: ISubscriber, id: number) => void,
      subscriptionPatterns?: Maybe<string[]>,
    ): MaybeOnError<ISubscriber>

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
    ): MaybeOnError<IUbusListener>

    event<const EventName extends keyof IUbusEvents, EventData extends UbusEventData<IUbusEvents[EventName]>>(
      eventId: EventName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<EventData> extends true
        ? [eventData?: Maybe<EventData>]
        : [eventData: EventData]
    ): MaybeOnError<true>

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
            ? Prettify<{
                type: Handlers['name']
                data: NormalizeUbusHandlerArgsInfo<Handlers['args'], false>
                info: TUbusNotificationRequestInfo
              } & IUbusRequest<ObjectName, Res>>
            : never,
        ) => Handlers['res'] | IUbusDeferred | void // UbusMethodResImpl<Handlers['res']> | IUbusDeferred
      : never
  // >

  export interface IUbusRequest<ObjectName extends keyof TUbusMethods, Res> {
    reply(res: Res, rcode?: Maybe<number>): MaybeOnError<true>

    error(rcode: number): MaybeOnError<true>

    defer(): MaybeOnError<true>

    get_fd(): MaybeOnError<number>

    set_fd(fd: TFileDescriptor): MaybeOnError<true>

    new_channel(
      cb?: Maybe<
        <
          MethodName extends keyof TUbusMethods[ObjectName],
          Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
          HandlerArgs extends UbusHandlerArgs<Handler>,
          HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
        >(
          this: IUbusChannel<ObjectName>,
          request: Prettify<
            {
              type?: MethodName
              args: NormalizeUbusHandlerArgsInfo<HandlerArgs>
            } & IUbusRequest<ObjectName, HandlerRes>
          >,
        ) => void
      >,
      disconnect_cb?: Maybe<(this: IUbusChannel<ObjectName>) => void>,
      timeout?: Maybe<number>,
    ): MaybeOnError<IUbusChannel<ObjectName>>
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
        ? [data?: Maybe<HandlerArgs>, returnMode?: Maybe<ReturnMode>]
        : [data: HandlerArgs, returnMode?: Maybe<ReturnMode>]
    ): MaybeOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>
    request<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      const ReturnMode extends TConnectionReturnMode,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          method: MethodName
          return?: ReturnMode
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<UbusHandlerResByReturnMode<HandlerRes, ReturnMode>>

    defer<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      method: MethodName,
      // prettier-ignore
      ...rest: IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
        ? [data?: Maybe<HandlerArgs>, cb?: Maybe<TConnectionDeferCb<HandlerRes>>, data_cb?: Maybe<TConnectionDeferDataCb<HandlerRes>>]
        : [data: HandlerArgs, cb?: Maybe<TConnectionDeferCb<HandlerRes>>, data_cb?: Maybe<TConnectionDeferDataCb<HandlerRes>>]
    ): MaybeOnError<IUbusDeferred>
    defer<
      const MethodName extends keyof TUbusMethods[ObjectName],
      Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          method: MethodName
          cb?: TConnectionDeferCb<HandlerRes>
          data_cb?: TConnectionDeferDataCb<HandlerRes>
          fd?: TFileDescriptor
          fd_cb?: (this: IUbusDeferred, fd: number) => void
        }
      >,
    ): MaybeOnError<IUbusDeferred>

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

  export interface IUbusObject<ObjectName extends TUbusObjects> {
    subscribed(): MaybeOnError<boolean>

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
          data?: Maybe<HandlerArgs>,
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
    ): MaybeOnError<INotify>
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
        ? Maybe<HandlerArgs>
        : HandlerArgs,
      data_cb: Maybe<(this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void>,
      status_cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      cb: Maybe<(this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void>,
      timeout: number,
    ): MaybeOnError<number>
    // signature: args as named object
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          type: HandlerName
          data_cb?: (this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void
          status_cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
          cb?: (this: INotify, idx: number, ret: ValueOf<typeof EStatus>) => void
        }>,
    ): MaybeOnError<INotify>
    // signature: args as named object and timeout
    notify<
      const HandlerName extends keyof TUbusNotifications[ObjectName],
      Handler extends UbusHandler<TUbusNotifications, ObjectName, HandlerName>,
      const HandlerArgs extends UbusHandlerArgs<Handler>,
      HandlerRes extends UbusHandlerRes<Handler, HandlerArgs>,
      INotify extends IUbusNotify,
    >(
      // prettier-ignore
      args:
        (IsUbusHandlerEmptyArgsAllowed<HandlerArgs> extends true
          ? { data?: Maybe<HandlerArgs> }
          : { data: HandlerArgs }
        )
        & FixOptionals<{
          type: HandlerName
          data_cb?: (this: INotify, type: ValueOf<typeof TUbusMsgType>, msg: HandlerRes) => void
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

  export interface IUbusSubscriber<ObjectName extends TUbusObjects> {
    subscribe(objectName: ObjectName): MaybeOnError<true>

    unsubscribe(objectName: ObjectName): MaybeOnError<true>

    remove(): MaybeOnError<true>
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
  export type UbusMethodImpl<
    ObjectName extends keyof TUbusMethods,
    MethodName extends keyof TUbusMethods[ObjectName],
    Handler extends UbusHandler<TUbusMethods, ObjectName, MethodName> = UbusHandler<TUbusMethods, ObjectName, MethodName>,
    HandlerArgs extends UbusHandlerArgs<Handler> = UbusHandlerArgs<Handler>,
    HandlerRes extends UbusHandlerRes<Handler, HandlerArgs> = UbusHandlerRes<Handler, HandlerArgs>,
    ArgsImpl extends UbusMethodArgsImpl<Handler> = UbusMethodArgsImpl<Handler>,
  > = Prettify<
    // prettier-ignore
    (IsOptionalUbusMethodArgsImpl<ArgsImpl> extends true
      ? { args?: ArgsImpl }
      : { args: ArgsImpl }
    ) & {
      call: (
        request: Prettify<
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
      ? IsUnknown<Handler['args']> extends true
        ? never
        : Handler['args'] extends null
          ? never
          : Handler['args'] extends object
            ? FilterImplicitKeys<Handler['args']>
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
}
