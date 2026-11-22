/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />
/// <reference types="@types-ucode/ucode-mod-fs" />

/**
 * # Debugger Module
 *
 * {@link https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode/Makefile#L135-L137 package}
 *
 * This module provides runtime debug functionality for ucode scripts.
 *
 * Functions can be individually imported and directly accessed using the
 * {@link https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/import#named_import named import}
 * syntax:
 *
 *   ```
 *   import { memdump, traceback } from 'debug';
 *
 *   let stacktrace = traceback(1);
 *
 *   memdump("/tmp/dump.txt");
 *   ```
 *
 * Alternatively, the module namespace can be imported
 * using a wildcard import statement:
 *
 *   ```
 *   import * as debug from 'debug';
 *
 *   let stacktrace = debug.traceback(1);
 *
 *   debug.memdump("/tmp/dump.txt");
 *   ```
 *
 * Additionally, the debug module namespace may also be imported by invoking the
 * `ucode` interpreter with the `-ldebug` switch.
 *
 * Upon loading, the `debug` module will register a `SIGUSR2` signal handler
 * which, upon receipt of the signal, will write a memory dump of the currently
 * running program to `/tmp/ucode.$timestamp.$pid.memdump`. This default
 * behavior can be inhibited by setting the `UCODE_DEBUG_MEMDUMP_ENABLED`
 * environment variable to `0` when starting the process. The memory dump signal
 * and output directory can be overridden with the `UCODE_DEBUG_MEMDUMP_SIGNAL`
 * and `UCODE_DEBUG_MEMDUMP_PATH` environment variables respectively.
 */
declare module 'debug' {
  import { Maybe, TUnknownObject } from '@ucode-ts/types'
  import { IFsFile, IFsProc } from 'fs'

  /**
   * Write a memory dump report to the given file.
   *
   * This function generates a human readable memory dump of ucode values
   * currently managed by the running VM which is useful to track down logical
   * memory leaks in scripts.
   *
   * The file parameter can be either a string value containing a file path, in
   * which case this function tries to create and write the report file at the
   * given location, or an already open file handle this function should write to.
   *
   * Returns `true` if the report has been written.
   *
   * Returns `null` if the file could not be opened or if the handle was invalid.
   *
   * @function memdump
   *
   * @param {string|IFsFile|IFsProc} file
   * The file path or open file handle to write report to.
   *
   * @return {?boolean}
   */
  export function memdump(file: string | IFsFile | IFsProc): Maybe<boolean>

  /**
   * @property Function
   * The function that was called.
   * @property {function} callee
   * The `this` context the function was called with.
   * @property {unknown} this
   * Indicates whether the function was invoked as a method.
   * @property {boolean} mcall
   * Indicates whether the VM was running in strict mode when the function was called (only applicable to non-C, pure ucode calls).
   * @property {boolean} [strict]
   * The name of the source file that called the function (only applicable to non-C, pure ucode calls).
   * @property {string} [filename]
   * The source line of the function call (only applicable to non-C, pure ucode calls).
   * @property {number} [line]
   * The source line offset of the function call (only applicable to non-C, pure ucode calls).
   * @property {number} [byte]
   * The surrounding source code context formatted as human-readable string, useful for generating debug messages (only applicable to non-C, pure ucode calls).
   */
  interface IStackTraceEntry {
    callee: Function
    this: unknown
    mcall: boolean
    strict?: boolean
    filename?: string
    line?: number
    byte?: number
    context?: string
  }

  /**
   * Capture call stack trace.
   *
   * This function captures the current call stack and returns it. The optional
   * level parameter controls how many calls up the trace should start. It
   * defaults to `1`, that is the function calling this `traceback()` function.
   *
   * Returns an array of stack trace entries describing the function invocations
   * up to the point where `traceback()` is called.
   *
   * @function traceback
   *
   * @param {number} [level=1]
   * The number of callframes up the call trace should start, `0` is this function
   * itself, `1` the function calling it and so on.
   *
   * @return {IStackTraceEntry[]}
   */
  export function traceback(level?: Maybe<number>): Maybe<IStackTraceEntry[]>

  /**
   * @property {string} filename
   * The name of the source file that called this function.
   * @property {number} line
   * The source line of the function call.
   * @property {number} byte
   * The source line offset of the function call.
   */
  interface ISourcePosition {
    filename: string
    line: number
    byte: number
  }

  /**
   * Obtain information about the current source position.
   *
   * The `sourcepos()` function determines the source code position of the
   * current instruction invoking this function.
   *
   * Returns a dictionary containing the filename, line number and line byte
   * offset of the call site.
   *
   * Returns `null` if this function was invoked from C code.
   *
   * @function sourcepos
   *
   * @return {?module:debug.SourcePosition}
   */
  export function sourcepos(): Maybe<ISourcePosition>

  /**
   * @property {string} name
   * The name of the captured variable.
   * @property {boolean} close
   * Indicates whether the captured variable (upvalue) is closed or not. A closed upvalue means that the function value outlived the declaration scope of the captured variable.
   * @property {unknown} value
   * The current value of the captured variable.
   * @property {number} [slot]
   * The stack slot of the captured variable. Only applicable to open (non-closed) captured variables.  }
   */
  interface IUpvalRef {
    name: string
    close: boolean
    value: unknown
    slot?: number
  }

  /**
   * @property {string} type
   * The name of the value type, one of `integer`, `boolean`, `string`, `double`, `array`, `object`, `regexp`, `cfunction`, `closure`, `upvalue` or `resource`.
   * @property {unknown} value
   * The value itself.
   * @property {boolean} tagged
   * Indicates whether the given value is internally stored as tagged pointer without an additional heap allocation.
   * @property {boolean} [mark]
   * Indicates whether the value has it's mark bit set, which is used for loop detection during recursive object traversal on garbage collection cycles or complex value stringification. Only applicable to non-tagged values.
   * @property {number} [refcount]
   * The current reference count of the value. Note that the `getinfo()` function places a reference to the value into the `value` field of the resulting information dictionary, so the ref count will always be at least 2 - one reference for the function call argument and one for the value property in the result dictionary. Only applicable to non-tagged values.
   * @property {boolean} [unsigned]
   * Whether the number value is internally stored as unsigned integer. Only applicable to non-tagged integer values.
   * @property {number} [address]
   * The address of the underlying C heap memory. Only applicable to non-tagged `string`, `array`, `object`, `cfunction` or `resource` values.
   * @property {number} [length]
   * The length of the underlying string memory. Only applicable to non-tagged `string` values.
   * @property {number} [count]
   * The amount of elements in the underlying memory structure. Only applicable to `array` and `object` values.
   * @property {boolean} [constant]
   * Indicates whether the value is constant (immutable). Only applicable to `array` and `object` values.
   * @property {unknown} [prototype]
   * The associated prototype value, if any. Only applicable to `array`, `object` and `prototype` values.
   * @property {string} [source]
   * The original regex source pattern. Only applicable to `regexp` values.
   * @property {boolean} [icase]
   * Whether the compiled regex has the `i` (ignore case) flag set. Only applicable to `regexp` values.
   * @property {boolean} [global]
   * Whether the compiled regex has the `g` (global) flag set. Only applicable to `regexp` values.
   * @property {boolean} [newline]
   * Whether the compiled regex has the `s` (single line) flag set. Only applicable to `regexp` values.
   * @property {number} [nsub]
   * The amount of capture groups within the regular expression. Only applicable to `regexp` values.
   * @property {string} [name]
   * The name of the non-anonymous function. Only applicable to `cfunction` and `closure` values. Set to `null` for anonymous function values.
   * @property {boolean} [arrow]
   * Indicates whether the ucode function value is an arrow function. Only applicable to `closure` values.
   * @property {boolean} [module]
   * Indicates whether the ucode function value is a module entry point. Only applicable to `closure` values.
   * @property {boolean} [strict]
   * Indicates whether the function body will be executed in strict mode. Only applicable to `closure` values.
   * @property {boolean} [vararg]
   * Indicates whether the ucode function takes a variable number of arguments. Only applicable to `closure` values.
   * @property {number} [nargs]
   * The number of arguments expected by the ucode function, excluding a potential final variable argument ellipsis. Only applicable to `closure` values.
   * @property {string[]} [argnames]
   * The names of the function arguments in their declaration order. Only applicable to `closure` values.
   * @property {number} [nupvals]
   * The number of upvalues associated with the ucode function. Only applicable to `closure` values.
   * @property {UpvalRef[]} [upvals]
   * An array of upvalue information objects. Only applicable to `closure` values.
   * @property {string} [filename]
   * The path of the source file the function was declared in. Only applicable to `closure` values.
   * @property {number} [line]
   * The source line number the function was declared at. Only applicable to `closure` values.
   * @property {number} [byte]
   * The source line offset the function was declared at. Only applicable to `closure` values.
   * @property {string} [type]
   * The resource type name. Only applicable to `resource` values.
   */
  type TValueInformation<T extends Types = Types> = {
    type: string
    value: unknown
  } & (
    | { tagged: true }
    | {
        tagged: false
        mark: boolean
        refcount: number
      }
  ) & {} & ValueInfoByType<{
      integer: {
        unsigned: boolean
      }
      string: {
        address?: number
        length?: number
      }
      array: {
        address: number
        count: number
        constant: boolean
        prototype: unknown
      }
      object: {
        address: number
        count: number
        constant: boolean
        prototype: unknown
      }
      regexp: {
        source: string
        icase: boolean
        global: boolean
        newline: boolean
        nsub: number
      }
      cfunction: {
        name: string
        address: number
      }
      closure: {
        name: string
        arrow: boolean
        module: boolean
        strict: boolean
        vararg: boolean
        nargs: number
        argnames: string[]
        nupvals: number
        upvals: IUpvalRef[]
        filename: string
        line: number
        byte: number
      }
      resource: {
        address: number
        prototype: unknown
      }
    }>[T]

  type Types = 'integer' | 'string' | 'array' | 'object' | 'regexp' | 'cfunction' | 'closure' | 'resource'

  type ValueInfoByType<T extends Record<Types, TUnknownObject>> = T

  /**
   * Obtain information about the given value.
   *
   * The `getinfo()` function allows querying internal information about the
   * given ucode value, such as the current reference count, the mark bit state
   * etc.
   *
   * Returns a dictionary with value type specific details.
   *
   * Returns `null` if a `null` value was provided.
   *
   * @function getinfo
   *
   * @param {*} value
   * The value to query information for.
   *
   * @return {?TValueInformation}
   */
  export function getinfo(value: unknown): TValueInformation<Types>

  /**
   * @property {number} index
   * The index of the local variable.
   * @property {string} name
   * The name of the local variable.
   * @property {unknown} value
   * The current value of the local variable.
   * @property {number} linefrom
   * The source line number of the local variable declaration.
   * @property {number} bytefrom
   * The source line offset of the local variable declaration.
   * @property {number} lineto
   * The source line number where the local variable goes out of scope.
   * @property {number} byteto
   * The source line offset where the local variable goes out of scope.
   */
  interface ILocalInfo {
    index: number
    name: string
    value: unknown
    linefrom: number
    bytefrom: number
    lineto: number
    byteto: number
  }

  /**
   * Obtain local variable.
   *
   * The `getlocal()` function retrieves information about the specified local
   * variable at the given call stack depth.
   *
   * The call stack depth specifies the amount of levels up local variables should
   * be queried. A value of `0` refers to this `getlocal()` function call itself,
   * `1` to the function calling `getlocal()` and so on.
   *
   * The variable to query might be either specified by name or by its index with
   * index numbers following the source code declaration order.
   *
   * Returns a dictionary holding information about the given variable.
   *
   * Returns `null` if the stack depth exceeds the size of the current call stack.
   *
   * Returns `null` if the invocation at the given stack depth is a C call.
   *
   * Returns `null` if the given variable name is not found or the given variable
   * index is invalid.
   *
   * @function getlocal
   *
   * @param {number} [level=1]
   * The amount of call stack levels up local variables should be queried.
   *
   * @param {string|number} variable
   * The variable index or variable name to obtain information for.
   *
   * @returns {?ILocalInfo}
   */
  export function getlocal(level: Maybe<number>, variable: string | number): Maybe<ILocalInfo>

  /**
   * Set local variable.
   *
   * The `setlocal()` function manipulates the value of the specified local
   * variable at the given call stack depth.
   *
   * The call stack depth specifies the amount of levels up local variables should
   * be updated. A value of `0` refers to this `setlocal()` function call itself,
   * `1` to the function calling `setlocal()` and so on.
   *
   * The variable to update might be either specified by name or by its index with
   * index numbers following the source code declaration order.
   *
   * Returns a dictionary holding information about the updated variable.
   *
   * Returns `null` if the stack depth exceeds the size of the current call stack.
   *
   * Returns `null` if the invocation at the given stack depth is a C call.
   *
   * Returns `null` if the given variable name is not found or the given variable
   * index is invalid.
   *
   * @function setlocal
   *
   * @param {number} [level=1]
   * The amount of call stack levels up local variables should be updated.
   *
   * @param {string|number} variable
   * The variable index or variable name to update.
   *
   * @param {*} [value=null]
   * The value to set the local variable to.
   *
   * @returns {?ILocalInfo}
   */
  export function setlocal(level: Maybe<string>, variable: string | number, value?: Maybe<unknown>): Maybe<ILocalInfo>

  /**
   * @property {number} index
   * The index of the captured variable (upvalue).
   * @property {string} name
   * The name of the captured variable.
   * @property {boolean} closed
   * Indicates whether the captured variable is closed or not. A closed upvalue means that the function outlived the declaration scope of the captured variable.
   * @property {unknown} value
   * The current value of the captured variable.
   */
  interface IUpvalInfo {
    index: number
    name: string
    closed: boolean
    value: unknown
  }

  /**
   * Obtain captured variable (upvalue).
   *
   * The `getupval()` function retrieves information about the specified captured
   * variable associated with the given function value or the invoked function at
   * the given call stack depth.
   *
   * The call stack depth specifies the amount of levels up the function should be
   * selected to query associated captured variables for. A value of `0` refers to
   * this `getupval()` function call itself, `1` to the function calling
   * `getupval()` and so on.
   *
   * The variable to query might be either specified by name or by its index with
   * index numbers following the source code declaration order.
   *
   * Returns a dictionary holding information about the given variable.
   *
   * Returns `null` if the given function value is not a closure.
   *
   * Returns `null` if the stack depth exceeds the size of the current call stack.
   *
   * Returns `null` if the invocation at the given stack depth is not a closure.
   *
   * Returns `null` if the given variable name is not found or the given variable
   * index is invalid.
   *
   * @function getupval
   *
   * @param {function|number} target
   * Either a function value referring to a closure to query upvalues for or a
   * stack depth number selecting a closure that many levels up.
   *
   * @param {string|number} variable
   * The variable index or variable name to obtain information for.
   *
   * @returns {?IUpvalInfo}
   */
  export function getupval(target: Function | number, variable: string | number): Maybe<IUpvalInfo>

  /**
   * Set upvalue.
   *
   * The `setupval()` function manipulates the value of the specified captured
   * variable associated with the given function value or the invoked function at
   * the given call stack depth.
   *
   * The call stack depth specifies the amount of levels up the function should be
   * selected to update associated captured variables for. A value of `0` refers
   * to this `setupval()` function call itself, `1` to the function calling
   * `setupval()` and so on.
   *
   * The variable to update might be either specified by name or by its index with
   * index numbers following the source code declaration order.
   *
   * Returns a dictionary holding information about the updated variable.
   *
   * Returns `null` if the given function value is not a closure.
   *
   * Returns `null` if the stack depth exceeds the size of the current call stack.
   *
   * Returns `null` if the invocation at the given stack depth is not a closure.
   *
   * Returns `null` if the given variable name is not found or the given variable
   * index is invalid.
   *
   * @function setupval
   *
   * @param {function|number} target
   * Either a function value referring to a closure to update upvalues for or a
   * stack depth number selecting a closure that many levels up.
   *
   * @param {string|number} variable
   * The variable index or variable name to update.
   *
   * @param {*} value
   * The value to set the variable to.
   *
   * @returns {?IUpvalInfo}
   */
  export function setupval(target: Function | number, variable: string | number, value: unknown): Maybe<IUpvalInfo>
}
