/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * # System logging functions
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L143-L145 package}
 *
 * The `log` module provides bindings to the POSIX syslog functions `openlog()`,
 * `syslog()` and `closelog()` as well as - when available - the OpenWrt
 * specific ulog library functions.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```
 *   import { openlog, syslog, LOG_PID, LOG_USER, LOG_ERR } from 'log';
 *
 *   openlog("my-log-ident", LOG_PID, LOG_USER);
 *   syslog(LOG_ERR, "An error occurred!");
 *
 *   // OpenWrt specific ulog functions
 *   import { ulog_open, ulog, ULOG_SYSLOG, LOG_DAEMON, LOG_INFO } from 'log';
 *
 *   ulog_open(ULOG_SYSLOG, LOG_DAEMON, "my-log-ident");
 *   ulog(LOG_INFO, "The current epoch is %d", time());
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```
 *   import * as log from 'log';
 *
 *   log.openlog("my-log-ident", log.LOG_PID, log.LOG_USER);
 *   log.syslog(log.LOG_ERR, "An error occurred!");
 *
 *   // OpenWrt specific ulog functions
 *   log.ulog_open(log.ULOG_SYSLOG, log.LOG_DAEMON, "my-log-ident");
 *   log.ulog(log.LOG_INFO, "The current epoch is %d", time());
 *   ```
 *
 * Additionally, the log module namespace may also be imported by invoking the
 * `ucode` interpreter with the `-llog` switch.
 *
 * ## Constants
 *
 * The `log` module declares a number of numeric constants to specify logging
 * facility, priority and option values, as well as ulog specific channels.
 *
 * ### Syslog Options
 *
 * | Constant Name | Description                                             |
 * |---------------|---------------------------------------------------------|
 * | `LOG_PID`     | Include PID with each message.                          |
 * | `LOG_CONS`    | Log to console if error occurs while sending to syslog. |
 * | `LOG_NDELAY`  | Open the connection to the logger immediately.          |
 * | `LOG_ODELAY`  | Delay open until the first message is logged.           |
 * | `LOG_NOWAIT`  | Do not wait for child processes created during logging. |
 *
 * ### Syslog Facilities
 *
 * | Constant Name  | Description                                      |
 * |----------------|--------------------------------------------------|
 * | `LOG_AUTH`     | Authentication/authorization messages.           |
 * | `LOG_AUTHPRIV` | Private authentication messages.                 |
 * | `LOG_CRON`     | Clock daemon (cron and at commands).             |
 * | `LOG_DAEMON`   | System daemons without separate facility values. |
 * | `LOG_FTP`      | FTP server daemon.                               |
 * | `LOG_KERN`     | Kernel messages.                                 |
 * | `LOG_LPR`      | Line printer subsystem.                          |
 * | `LOG_MAIL`     | Mail system.                                     |
 * | `LOG_NEWS`     | Network news subsystem.                          |
 * | `LOG_SYSLOG`   | Messages generated internally by syslogd.        |
 * | `LOG_USER`     | Generic user-level messages.                     |
 * | `LOG_UUCP`     | UUCP subsystem.                                  |
 * | `LOG_LOCAL0`   | Local use 0 (custom facility).                   |
 * | `LOG_LOCAL1`   | Local use 1 (custom facility).                   |
 * | `LOG_LOCAL2`   | Local use 2 (custom facility).                   |
 * | `LOG_LOCAL3`   | Local use 3 (custom facility).                   |
 * | `LOG_LOCAL4`   | Local use 4 (custom facility).                   |
 * | `LOG_LOCAL5`   | Local use 5 (custom facility).                   |
 * | `LOG_LOCAL6`   | Local use 6 (custom facility).                   |
 * | `LOG_LOCAL7`   | Local use 7 (custom facility).                   |
 *
 * ### Syslog Priorities
 *
 * | Constant Name | Description                         |
 * |---------------|-------------------------------------|
 * | `LOG_EMERG`   | System is unusable.                 |
 * | `LOG_ALERT`   | Action must be taken immediately.   |
 * | `LOG_CRIT`    | Critical conditions.                |
 * | `LOG_ERR`     | Error conditions.                   |
 * | `LOG_WARNING` | Warning conditions.                 |
 * | `LOG_NOTICE`  | Normal, but significant, condition. |
 * | `LOG_INFO`    | Informational message.              |
 * | `LOG_DEBUG`   | Debug-level message.                |
 *
 * ### Ulog channels
 *
 * | Constant Name | Description                          |
 * |---------------|--------------------------------------|
 * | `ULOG_KMSG`   | Log messages to `/dev/kmsg` (dmesg). |
 * | `ULOG_STDIO`  | Log messages to stdout.              |
 * | `ULOG_SYSLOG` | Log messages to syslog.              |
 *
 * @module log
 */
declare module 'log' {
  import type { Maybe, MaybeArray, ValueOf } from '@ucode-ts/types'

  /**
   * Syslog Options
   */

  /**
   * The following log option strings are recognized:
   *
   * | Log Option | Description                                                |
   * |------------|------------------------------------------------------------|
   * | `"pid"`    | Include PID with each message.                             |
   * | `"cons"`   | Log to console if an error occurs while sending to syslog. |
   * | `"ndelay"` | Open the connection to the logger immediately.             |
   * | `"odelay"` | Delay open until the first message is logged.              |
   * | `"nowait"` | Do not wait for child processes created during logging.    |
   */
  export type TSyslogOptionName = keyof typeof ESyslogOption extends `LOG_${infer O}` ? Lowercase<O> : never

  enum ESyslogOption {
    LOG_PID = 0x01,
    LOG_CONS = 0x02,
    LOG_ODELAY = 0x04,
    LOG_NDELAY = 0x08,
    LOG_NOWAIT = 0x10,
  }
  /** Include PID with each message. */
  export const LOG_PID: typeof ESyslogOption.LOG_PID
  /** Log to console if error occurs while sending to syslog. */
  export const LOG_CONS: typeof ESyslogOption.LOG_CONS
  /** Open the connection to the logger immediately. */
  export const LOG_NDELAY: typeof ESyslogOption.LOG_NDELAY
  /** Delay open until the first message is logged. */
  export const LOG_ODELAY: typeof ESyslogOption.LOG_ODELAY
  /** Do not wait for child processes created during logging. */
  export const LOG_NOWAIT: typeof ESyslogOption.LOG_NOWAIT

  /**
   * Syslog Facilities
   */
  /**
   * The following log facility strings are recognized:
   *
   * | Facility     | Description                                      |
   * |--------------|--------------------------------------------------|
   * | `"kern"`     | Kernel messages.                                 |
   * | `"user"`     | Generic user-level messages.                     |
   * | `"mail"`     | Mail system.                                     |
   * | `"daemon"`   | System daemons without separate facility values. |
   * | `"auth"`     | Authentication/authorization messages.           |
   * | `"syslog"`   | Messages generated internally by syslogd.        |
   * | `"lpr"`      | Line printer subsystem.                          |
   * | `"news"`     | Network news subsystem.                          |
   * | `"uucp"`     | UUCP subsystem.                                  |
   * | `"cron"`     | Clock daemon (cron and at commands).             |
   * | `"authpriv"` | Private authentication messages.                 |
   * | `"ftp"`      | FTP server daemon.                               |
   * | `"local0"`   | Local use 0 (custom facility).                   |
   * | `"local1"`   | Local use 1 (custom facility).                   |
   * | `"local2"`   | Local use 2 (custom facility).                   |
   * | `"local3"`   | Local use 3 (custom facility).                   |
   * | `"local4"`   | Local use 4 (custom facility).                   |
   * | `"local5"`   | Local use 5 (custom facility).                   |
   * | `"local6"`   | Local use 6 (custom facility).                   |
   * | `"local7"`   | Local use 7 (custom facility).                   |
   */
  export type TLogFacilityName = keyof typeof SyslogFacility extends `LOG_${infer F}` ? Lowercase<F> : never

  const SyslogFacility: {
    LOG_KERN: 0 // 0<<3
    LOG_USER: 8 // 1<<3
    LOG_MAIL: 16 // 2<<3
    LOG_DAEMON: 24 // 3<<3
    LOG_AUTH: 32 // 4<<3
    LOG_SYSLOG: 40 // 5<<3
    LOG_LPR: 48 // 6<<3
    LOG_NEWS: 56 // 7<<3
    LOG_UUCP: 64 // 8<<3
    LOG_CRON: 72 // 9<<3
    LOG_AUTHPRIV: 80 // 10<<3
    LOG_FTP: 88 // 11<<3
    LOG_LOCAL0: 128 // 16<<3
    LOG_LOCAL1: 136 // 17<<3
    LOG_LOCAL2: 144 // 18<<3
    LOG_LOCAL3: 152 // 19<<3
    LOG_LOCAL4: 160 // 20<<3
    LOG_LOCAL5: 168 // 21<<3
    LOG_LOCAL6: 176 // 22<<3
    LOG_LOCAL7: 184 // 23<<3
  }
  /** Kernel messages. */
  export const LOG_KERN: typeof SyslogFacility.LOG_KERN
  /** Generic user-level messages. */
  export const LOG_USER: typeof SyslogFacility.LOG_USER
  /** Mail system. */
  export const LOG_MAIL: typeof SyslogFacility.LOG_MAIL
  /** System daemons without separate facility values. */
  export const LOG_DAEMON: typeof SyslogFacility.LOG_DAEMON
  /** Authentication/authorization messages. */
  export const LOG_AUTH: typeof SyslogFacility.LOG_AUTH
  /** Messages generated internally by syslogd. */
  export const LOG_SYSLOG: typeof SyslogFacility.LOG_SYSLOG
  /** Line printer subsystem. */
  export const LOG_LPR: typeof SyslogFacility.LOG_LPR
  /** Network news subsystem. */
  export const LOG_NEWS: typeof SyslogFacility.LOG_NEWS
  /** UUCP subsystem. */
  export const LOG_UUCP: typeof SyslogFacility.LOG_UUCP
  /** Clock daemon (cron and at commands) */
  export const LOG_CRON: typeof SyslogFacility.LOG_CRON
  /** Private authentication messages. */
  export const LOG_AUTHPRIV: typeof SyslogFacility.LOG_AUTHPRIV
  /** FTP server daemon. */
  export const LOG_FTP: typeof SyslogFacility.LOG_FTP
  /** Local use 0 (custom facility) */
  export const LOG_LOCAL0: typeof SyslogFacility.LOG_LOCAL0
  /** Local use 1 (custom facility) */
  export const LOG_LOCAL1: typeof SyslogFacility.LOG_LOCAL1
  /** Local use 2 (custom facility) */
  export const LOG_LOCAL2: typeof SyslogFacility.LOG_LOCAL2
  /** Local use 3 (custom facility) */
  export const LOG_LOCAL3: typeof SyslogFacility.LOG_LOCAL3
  /** Local use 4 (custom facility) */
  export const LOG_LOCAL4: typeof SyslogFacility.LOG_LOCAL4
  /** Local use 5 (custom facility) */
  export const LOG_LOCAL5: typeof SyslogFacility.LOG_LOCAL5
  /** Local use 6 (custom facility) */
  export const LOG_LOCAL6: typeof SyslogFacility.LOG_LOCAL6
  /** Local use 7 (custom facility) */
  export const LOG_LOCAL7: typeof SyslogFacility.LOG_LOCAL7

  /**
   * Syslog Priorities
   */
  /**
   * The following log priority strings are recognized:
   *
   * | Priority    | Description                         |
   * |-------------|-------------------------------------|
   * | `"emerg"`   | System is unusable.                 |
   * | `"alert"`   | Action must be taken immediately.   |
   * | `"crit"`    | Critical conditions.                |
   * | `"err"`     | Error conditions.                   |
   * | `"warning"` | Warning conditions.                 |
   * | `"notice"`  | Normal, but significant, condition. |
   * | `"info"`    | Informational message.              |
   * | `"debug"`   | Debug-level message.                |
   */
  export type TLogPriorityName = keyof typeof SyslogPriority extends `LOG_${infer P}` ? Lowercase<P> : never

  const SyslogPriority: {
    LOG_EMERG: 0
    LOG_ALERT: 1
    LOG_CRIT: 2
    LOG_ERR: 3
    LOG_WARNING: 4
    LOG_NOTICE: 5
    LOG_INFO: 6
    LOG_DEBUG: 7
  }

  /** System is unusable. */
  export const LOG_EMERG: typeof SyslogPriority.LOG_EMERG
  /** Action must be taken immediately. */
  export const LOG_ALERT: typeof SyslogPriority.LOG_ALERT
  /** Critical conditions. */
  export const LOG_CRIT: typeof SyslogPriority.LOG_CRIT
  /** Error conditions. */
  export const LOG_ERR: typeof SyslogPriority.LOG_ERR
  /** Warning conditions. */
  export const LOG_WARNING: typeof SyslogPriority.LOG_WARNING
  /** Normal, but significant, condition. */
  export const LOG_NOTICE: typeof SyslogPriority.LOG_NOTICE
  /** Informational message. */
  export const LOG_INFO: typeof SyslogPriority.LOG_INFO
  /** Debug-level message. */
  export const LOG_DEBUG: typeof SyslogPriority.LOG_DEBUG

  /**
   * Ulog channels
   */
  /**
   * The following ulog channel strings are recognized:
   *
   * | Channel    | Description                                       |
   * |------------|---------------------------------------------------|
   * | `"kmsg"`   | Log to `/dev/kmsg`, log messages appear in dmesg. |
   * | `"syslog"` | Use standard `syslog()` mechanism.                |
   * | `"stdio"`  | Use stderr for log output.                        |
   */
  export type TUlogChannelName = keyof typeof EUlogChannel extends `ULOG_${infer C}` ? Lowercase<C> : never

  const enum EUlogChannel {
    ULOG_KMSG = 1,
    ULOG_SYSLOG = 2,
    ULOG_STDIO = 4,
  }

  /** ULOG_KMSG - Log messages to `/dev/kmsg` (dmesg) */
  export const ULOG_KMSG: EUlogChannel.ULOG_KMSG
  /** ULOG_STDIO - Log messages to stdout. */
  export const ULOG_STDIO: EUlogChannel.ULOG_STDIO
  /** ULOG_SYSLOG - Log messages to syslog. */
  export const ULOG_SYSLOG: EUlogChannel.ULOG_SYSLOG

  /**
   * Open connection to system logger.
   *
   * The `openlog()` function instructs the program to establish a connection to
   * the system log service and configures the default facility and identification
   * for use in subsequent log operations. It may be omitted, in which case the
   * first call to `syslog()` will implicitly call `openlog()` with a default
   * ident value representing the program name and a default `LOG_USER` facility.
   *
   * The log option argument may be either a single string value containing an
   * option name, an array of option name strings or a numeric value representing
   * a bitmask of `LOG_*` option constants.
   *
   * The facility argument may be either a single string value containing a
   * facility name or one of the numeric `LOG_*` facility constants in the module
   * namespace.
   *
   * Returns `true` if the system `openlog()` function was invoked.
   *
   * Returns `false` if an invalid argument, such as an unrecognized option or
   * facility name, was provided.
   *
   * @function openlog
   *
   * @param {string} [ident]
   * A string identifying the program name. If omitted, the name of the calling
   * process is used by default.
   *
   * @param {number|TSyslogOptionName|TSyslogOptionName[]} [options]
   * Logging options to use.
   *
   * See {@link TSyslogOptionName|LogOption} for recognized option names.
   *
   * @param {number|TLogFacilityName} [facility="user"]
   * The facility to use for log messages generated by subsequent syslog calls.
   *
   * See {@link TLogFacilityName|LogFacility} for recognized facility names.
   *
   * @returns {boolean}
   *
   * @example
   * // Example usage of openlog function
   * openlog("myapp", LOG_PID | LOG_NDELAY, LOG_LOCAL0);
   *
   * // Using option names instead of bitmask and LOG_USER facility
   * openlog("myapp", [ "pid", "ndelay" ], "user");
   */
  export function openlog(
    ident?: Maybe<string>,
    options?: Maybe<ESyslogOption | MaybeArray<TSyslogOptionName>>,
    facility?: Maybe<ValueOf<typeof SyslogFacility> | TLogFacilityName>,
  ): boolean

  /**
   * Log a message to the system logger.
   *
   * This function logs a message to the system logger. The function behaves in a
   * sprintf-like manner, allowing the use of format strings and associated
   * arguments to construct log messages.
   *
   * If the `openlog` function has not been called explicitly before, `syslog()`
   * implicitly calls `openlog()`, using a default ident and `LOG_USER` facility
   * value before logging the message.
   *
   * If the `format` argument is not a string and not `null`, it will be
   * implicitly converted to a string and logged as-is, without further format
   * string processing.
   *
   * Returns `true` if a message was passed to the system `syslog()` function.
   *
   * Returns `false` if an invalid priority value or an empty message was given.
   *
   * @function syslog
   *
   * @param {number|TLogPriorityName} priority
   * Log message priority. May be either a number value (potentially bitwise OR-ed
   * with a log facility constant) which is passed as-is to the system `syslog()`
   * function or a priority name string.
   *
   * See {@link TLogPriorityName|LogPriority} for recognized priority names.
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * // Example usage of syslog function with format string and arguments
   * const username = "user123";
   * const errorCode = 404;
   * syslog(LOG_ERR, "User %s encountered error: %d", username, errorCode);
   *
   * // If openlog has not been called explicitly, it is implicitly called with defaults:
   * syslog(LOG_INFO, "This message will be logged with default settings.");
   *
   * // Selectively override used facility by OR-ing numeric constant
   * const password =" secret";
   * syslog(LOG_DEBUG|LOG_AUTHPRIV, "The password %s has been wrong", secret);
   *
   * // Using priority names for logging
   * syslog("emerg", "System shutdown imminent!");
   *
   * // Implicit stringification
   * syslog("debug", { foo: 1, bar: true, baz: [1, 2, 3] });
   */
  export function syslog(priority: ValueOf<typeof SyslogPriority> | TLogPriorityName, format: string, ...args: unknown[]): boolean
  export function syslog(priority: ValueOf<typeof SyslogPriority> | TLogPriorityName, arg: unknown): boolean

  /**
   * Close connection to system logger.
   *
   * The usage of this function is optional, and usually an explicit log
   * connection tear down is not required.
   *
   * @function closelog
   */
  export function closelog(): null

  /**
   * Configure ulog logger.
   *
   * This functions configures the ulog mechanism and is analogeous to using the
   * `openlog()` function in conjuncton with `syslog()`.
   *
   * The `ulog_open()` function is OpenWrt specific and may not be present on
   * other systems. Use `openlog()` and `syslog()` instead for portability to
   * non-OpenWrt environments.
   *
   * A program may use multiple channels to simultaneously output messages using
   * different means. The channel argument may either be a single string value
   * containing a channel name, an array of channel names or a numeric value
   * representing a bitmask of `ULOG_*` channel constants.
   *
   * The facility argument may be either a single string value containing a
   * facility name or one of the numeric `LOG_*` facility constants in the module
   * namespace.
   *
   * The default facility value varies, depending on the execution context of the
   * program. In OpenWrt's preinit boot phase, or when stdout is not connected to
   * an interactive terminal, the facility defaults to `"daemon"` (`LOG_DAEMON`),
   * otherwise to `"user"` (`LOG_USER`).
   *
   * Likewise, the default channel is selected depending on the context. During
   * OpenWrt's preinit boot phase, the `"kmsg"` channel is used, for interactive
   * terminals the `"stdio"` one and for all other cases the `"syslog"` channel
   * is selected.
   *
   * Returns `true` if ulog was configured.
   *
   * Returns `false` if an invalid argument, such as an unrecognized channel or
   * facility name, was provided.
   *
   * @function ulog_open
   *
   * @param {number|TUlogChannelName|TUlogChannelName[]} [channel]
   * Specifies the log channels to use.
   *
   * See {@link TUlogChannelName|UlogChannel} for recognized channel names.
   *
   * @param {number|TLogFacilityName} [facility]
   * The facility to use for log messages generated by subsequent `ulog()` calls.
   *
   * See {@link TLogFacilityName|LogFacility} for recognized facility names.
   *
   * @param {string} [ident]
   * A string identifying the program name. If omitted, the name of the calling
   * process is used by default.
   *
   * @returns {boolean}
   *
   * @example
   * // Log to dmesg and stderr
   * ulog_open(["stdio", "kmsg"], "daemon", "my-program");
   *
   * // Use numeric constants and use implicit default ident
   * ulog_open(ULOG_SYSLOG, LOG_LOCAL0);
   */
  export function ulog_open(
    channel?: Maybe<EUlogChannel | MaybeArray<TUlogChannelName>>,
    facility?: Maybe<ValueOf<typeof SyslogFacility> | TLogFacilityName>,
    ident?: Maybe<string>,
  ): boolean

  /**
   * Log a message via the ulog mechanism.
   *
   * The `ulog()` function outputs the given log message to all configured ulog
   * channels unless the given priority level exceeds the globally configured ulog
   * priority threshold. See {@link ulog_threshold|ulog_threshold()}
   * for details.
   *
   * The `ulog()` function is OpenWrt specific and may not be present on other
   * systems. Use `syslog()` instead for portability to non-OpenWrt environments.
   *
   * Like `syslog()`, the function behaves in a sprintf-like manner, allowing the
   * use of format strings and associated arguments to construct log messages.
   *
   * If the `ulog_open()` function has not been called explicitly before, `ulog()`
   * implicitly configures certain defaults, see
   * {@link ulog_open|ulog_open()} for a detailled description.
   *
   * If the `format` argument is not a string and not `null`, it will be
   * implicitly converted to a string and logged as-is, without further format
   * string processing.
   *
   * Returns `true` if a message was passed to the underlying `ulog()` function.
   *
   * Returns `false` if an invalid priority value or an empty message was given.
   *
   * @function ulog
   *
   * @param {number|TLogPriorityName} priority
   * Log message priority. Maybe either a number value or a priority name string.
   *
   * See {@link TLogPriorityName|LogPriority} for recognized priority names.
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * // Example usage of ulog function with format string and arguments
   * const username = "user123";
   * const errorCode = 404;
   * ulog(LOG_ERR, "User %s encountered error: %d", username, errorCode);
   *
   * // Using priority names for logging
   * ulog("err", "General error encountered");
   *
   * // Implicit stringification
   * ulog("debug", { foo: 1, bar: true, baz: [1, 2, 3] });
   *
   * @see ulog_open
   * @see ulog_threshold
   * @see syslog
   */
  export function ulog(priority: ValueOf<typeof SyslogPriority> | TLogPriorityName, format: string, ...args: unknown[]): boolean
  export function ulog(priority: ValueOf<typeof SyslogPriority> | TLogPriorityName, arg: unknown): boolean

  /**
   * Close ulog logger.
   *
   * Resets the ulog channels, the default facility and the log ident value to
   * defaults.
   *
   * In case the `"syslog"` channel has been configured, the underlying
   * `closelog()` function will be invoked.
   *
   * The usage of this function is optional, and usually an explicit ulog teardown
   * is not required.
   *
   * The `ulog_close()` function is OpenWrt specific and may not be present on
   * other systems. Use `closelog()` in conjunction with `syslog()` instead for
   * portability to non-OpenWrt environments.
   *
   * @function ulog_close
   *
   * @see closelog
   */
  export function ulog_close(): null

  /**
   * Set ulog priority threshold.
   *
   * This function configures the application wide log message threshold for log
   * messages emitted with `ulog()`. Any message with a priority higher (= less
   * severe) than the threshold priority will be discarded. This is useful to
   * implement application wide verbosity settings without having to wrap `ulog()`
   * invocations into a helper function or guarding code.
   *
   * When no explicit threshold has been set, `LOG_DEBUG` is used by default,
   * allowing log messages with all known priorities.
   *
   * The `ulog_threshold()` function is OpenWrt specific and may not be present on
   * other systems. There is no syslog equivalent to this ulog specific threshold
   * mechanism.
   *
   * The priority argument may be either a string value containing a priority name
   * or one of the numeric `LOG_*` priority constants in the module namespace.
   *
   * Returns `true` if a threshold was set.
   *
   * Returns `false` if an invalid priority value was given.
   *
   * @function ulog_threshold
   *
   * @param {number|TLogPriorityName} [priority]
   * The priority threshold to configure.
   *
   * See {@link TLogPriorityName|LogPriority} for recognized priority names.
   *
   * @returns {boolean}
   *
   * @example
   * // Set threshold to "warning" or more severe
   * ulog_threshold(LOG_WARNING);
   *
   * // This message will be supressed
   * ulog(LOG_DEBUG, "Testing thresholds");
   *
   * // Using priority name
   * ulog_threshold("debug");
   */
  export function ulog_threshold(priority?: Maybe<ValueOf<typeof SyslogPriority> | TLogPriorityName>): boolean

  /**
   * Invoke ulog with LOG_INFO.
   *
   * This function is convenience wrapper for `ulog(LOG_INFO, ...)`.
   *
   * See {@link ulog|ulog()} for details.
   *
   * @function INFO
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * INFO("This is an info log message");
   */
  export function INFO(format: string, ...args: unknown[]): boolean
  export function INFO(arg: unknown): boolean

  /**
   * Invoke ulog with LOG_NOTICE.
   *
   * This function is convenience wrapper for `ulog(LOG_NOTICE, ...)`.
   *
   * See {@link ulog|ulog()} for details.
   *
   * @function NOTE
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * NOTE("This is a notification log message");
   */
  export function NOTE(format: string, ...args: unknown[]): boolean
  export function NOTE(arg: unknown): boolean

  /**
   * Invoke ulog with LOG_WARNING.
   *
   * This function is convenience wrapper for `ulog(LOG_WARNING, ...)`.
   *
   * See {@link ulog|ulog()} for details.
   *
   * @function WARN
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * WARN("This is a warning");
   */
  export function WARN(format: string, ...args: unknown[]): boolean
  export function WARN(arg: unknown): boolean

  /**
   * Invoke ulog with LOG_ERR.
   *
   * This function is convenience wrapper for `ulog(LOG_ERR, ...)`.
   *
   * See {@link ulog|ulog()} for details.
   *
   * @function ERR
   *
   * @param {*} format
   * The sprintf-like format string for the log message, or any other, non-null,
   * non-string value type which will be implicitly stringified and logged as-is.
   *
   * @param {...*} [args]
   * In case a format string value was provided in the previous argument, then
   * all subsequent arguments are used to replace the placeholders in the format
   * string.
   *
   * @returns {boolean}
   *
   * @example
   * ERR("This is an error!");
   */
  export function ERR(format: string, ...args: unknown[]): boolean
  export function ERR(arg: unknown): boolean
}
