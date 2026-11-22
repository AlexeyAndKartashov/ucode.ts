/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />
/// <reference types="@types-ucode/ucode-mod-fs" />
/// <reference types="@types-ucode/liblucihttp-ucode" />

/**
 * https://git.openwrt.org/?p=project/luci.git;a=blob;f=modules/luci-base/ucode/http.uc;h=e7f64ae6e9fe00bd1981518927565829a14b11ba;hb=HEAD
 */

declare module 'luci.http' {
  import type { Json, Maybe, PartialNullableDeep } from '@ucode-ts/types'
  import { header_attribute } from 'lucihttp'
  import type { IFsFile } from 'fs'

  export let HTTP_MAX_CONTENT: number

  type TSource = () => Maybe<string>
  type TSink = () => (...chunks: string[]) => void
  type TFileCallback = (
    fileMeta:
      | {
          name: 'raw'
          encoding: string
        }
      | {
          name: string
          /** same as `name` */
          '1': string
          file: string
          headers: Record<string, string>
        },
    buffer: Maybe<string>,
    done: boolean,
  ) => void

  /**
   * Decode a mime encoded http message body with multipart/form-data
   * Content-Type. Stores all extracted data associated with its parameter name
   * in the params table within the given message object. Multiple parameter
   * values are stored as tables, ordinary ones as strings.
   * If an optional file callback function is given then it is fed with the
   * file contents chunk by chunk and only the extracted file name is stored
   * within the params table. The callback function will be called subsequently
   * with three arguments:
   *  - Table containing decoded (name, file) and raw (headers) mime header data
   *  - String value containing a chunk of the file data
   *  - Boolean which indicates whether the current chunk is the last one (eof)
   */
  export function mimedecode_message_body(src: TSource, msg: TLuciHttp['message'], file_cb: TFileCallback): void

  /**
   * Decode an urlencoded http message body with application/x-www-urlencoded
   * Content-Type. Stores all extracted data associated with its parameter name
   * in the params table within the given message object. Multiple parameter
   * values are stored as tables, ordinary ones as strings.
   */
  export function urldecode_message_body(src: TSource, msg: TLuciHttp['message']): void

  /**
   * This function will examine the Content-Type within the given message object
   * to select the appropriate content decoder.
   * Currently the application/x-www-urlencoded and application/form-data
   * mime types are supported. If the encountered content encoding can't be
   * handled then the whole message body will be stored unaltered as 'content'
   * property within the given message object.
   */
  export function parse_message_body(src: TSource, msg: TLuciHttp['message'], filecb: TFileCallback): boolean

  /**
   * build qs with `urlencode` from `lucihttp` with `ENCODE_IF_NEEDED | ENCODE_FULL` flags
   */
  export function build_querystring(q: Record<string, string>): string

  /**
   * `urlencode` from `lucihttp` with `ENCODE_IF_NEEDED | ENCODE_FULL` flags
   */
  export function urlencode<T extends Maybe<string>>(value: T): T

  /**
   * `urldecode` from `lucihttp` with `DECODE_IF_NEEDED | (decode_plus ? DECODE_PLUS : 0)` flags
   */
  export function urldecode<T extends Maybe<string>>(value: T, decode_plus: boolean): T

  /**
   * Extract and split urlencoded data pairs, separated bei either "&" or ";"
   * from given url or string. Returns a table with urldecoded values.
   * Simple parameters are stored as string values associated with the parameter
   * name within the table. Parameters with multiple values are stored as array
   * containing the corresponding values.
   */
  export function urldecode_params(url: string, tbl?: Maybe<Record<string, string>>): Record<string, string>

  /**
   * Encode each key-value-pair in given table to x-www-urlencoded format,
   * separated by '&'. Tables are encoded as parameters with multiple values by
   * repeating the parameter name with each value.
   * */
  export function urlencode_params(tbl: Record<string, string> | string[]): string

  type TEnv = Record<string, string>

  export type TLuciHttp<Env extends TEnv = TEnv> = PartialNullableDeep<{
    input: TSource
    output: TSink
    file: Maybe<IFsFile>

    message: {
      env: Env
      headers: Record<string, string>
      params: ReturnType<typeof urldecode_params>
      content?: string
      content_length?: number
    }

    parsed_input: boolean
    headers?: Record<string, string>
    status_code?: number
    status_message?: string
    closed?: true
    eoh?: true
    filehandler?: Maybe<TFileCallback>

    formvalue(name: string, noparse?: Maybe<boolean>): Maybe<string>
    formvalue(name: null, noparse?: Maybe<boolean>): Record<string, string>

    formvaluetable(prefix: string): Record<string, string>
    content(): Maybe<string>
    getcookie(name: string): ReturnType<typeof header_attribute>

    getenv<T extends string>(name: T): Maybe<Env[T]>
    getenv(): Env

    setfilehandler(callback: TFileCallback): void
    _parse_input(): void
    close(): void
    header(key: string, value: string): void
    prepare_content(mime: string): void
    status(code?: Maybe<number>, message?: Maybe<string>): void
    write_headers(): void
    /** If the content chunk is nil this function will automatically invoke close. */
    write(content?: Maybe<string>): true | void
    redirect(url: string): void
    write_json(value: Json): void

    urlencode: typeof urlencode
    urlencode_params: typeof urlencode_params
    urldecode: typeof urldecode
    urldecode_params: typeof urldecode_params
    build_querystring: typeof build_querystring
  }>

  const http: (env: TEnv, sourcein: TLuciHttp['input'], sinkout: TLuciHttp['output']) => TLuciHttp
  export default http
}
