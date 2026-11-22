/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * `liblucihttp-ucode`
 * https://github.com/jow-/lucihttp/blob/9b5b683fbb2bb0010aa031d620d0ab8105516757/lib/ucode.c
 * https://github.com/openwrt/luci/blob/2382578209de8701e9a4b9923de436109269b4b4/contrib/package/lucihttp/Makefile#L36
 *
 * @examples
 *  https://github.com/jow-/lucihttp/blob/9b5b683fbb2bb0010aa031d620d0ab8105516757/testcases/ucode/utils.uc
 *  https://github.com/jow-/lucihttp/blob/9b5b683fbb2bb0010aa031d620d0ab8105516757/testcases/ucode/multipart.uc
 *  https://github.com/jow-/lucihttp/blob/9b5b683fbb2bb0010aa031d620d0ab8105516757/testcases/ucode/urlencoded.uc
 */

declare module 'lucihttp' {
  import { ValueOf, Maybe } from '@ucode-ts/types'

  type TMultipartCallbackType = {
    BODY_BEGIN: 0
    PART_INIT: 1
    HEADER_NAME: 2
    HEADER_VALUE: 3
    PART_BEGIN: 4
    PART_DATA: 5
    PART_END: 6
    BODY_END: 7
    EOF: 7
    ERROR: 8
  }

  interface IParserMultipart extends TMultipartCallbackType {
    parse(buf?: Maybe<string>): Maybe<boolean>
  }

  export function multipart_parser(
    boundary: `multipart/${string}`,
    cb?: Maybe<(type: ValueOf<TMultipartCallbackType>, buffer: Maybe<string>, bufferLength: number) => boolean>,
    limit?: Maybe<number>,
  ): Maybe<IParserMultipart>

  type TUrldecCallbackType = {
    TUPLE: 0
    NAME: 1
    VALUE: 2
    EOF: 3
    ERROR: 4
  }

  interface IParserUrlencoded extends TUrldecCallbackType {
    parse(buf?: Maybe<string>): Maybe<boolean>
  }

  export function urlencoded_parser(
    cb?: Maybe<(type: ValueOf<TUrldecCallbackType>, buffer: string | null, bufferLength: number) => boolean>,
    limit?: Maybe<number>,
  ): Maybe<IParserUrlencoded>

  /**
   * URL-encode given string and return encoded copy.
   *
   * Returns a newly allocated string containing the encoded contents of the
   * input string. If a length pointer is provided, it is set to the length
   * of the encoded string.
   *
   * If a non-zero length is specified, decodes at most length bytes, else
   * decodes until the first null byte.
   *
   * In case memory allocation fails, returns NULL and sets the length pointer
   * to zero.
   *
   * Takes a number of possible flags to influence encoding:
   *
   *  `ENCODE_FULL`
   *  Additionally encode the characters '#', '$', '&', '+', ',', '/', ':',
   *  ';', '=', '?' and '@'.
   *
   *  `ENCODE_SPACE_PLUS`
   *  Encode space characters using the plus ('+') character instead of the
   *  usual %20 escape sequence.
   *
   *  `ENCODE_IF_NEEDED`
   *  Only return a string if any actual encoding was nescessary, otherwise
   *  return NULL but still set the length pointer.
   */
  export function urlencode(input: string, flags?: Maybe<EEncodeFlags>): Maybe<string>

  enum EEncodeFlags {
    ENCODE_FULL = 1,
    ENCODE_IF_NEEDED = 2,
    ENCODE_SPACE_PLUS = 4,
  }

  export const ENCODE_FULL: typeof EEncodeFlags.ENCODE_FULL
  export const ENCODE_IF_NEEDED: typeof EEncodeFlags.ENCODE_IF_NEEDED
  export const ENCODE_SPACE_PLUS: typeof EEncodeFlags.ENCODE_SPACE_PLUS

  /**
   * URL-decode given string and return decoded copy.
   *
   * Returns a newly allocated string containing the decoded contents of the
   * input string. If a length pointer is provided, it is set to the length
   * of the decoded string.
   *
   * If a non-zero length is specified, decodes at most length bytes, else
   * decodes until the first null byte.
   *
   * In case memory allocation fails, or if strict decoding is requested and an
   * invalid input string is passed, returns NULL and sets the length pointer
   * to zero.
   *
   * Takes a number of possible flags to influence decoding:
   *
   *  `DECODE_STRICT`
   *  Return NULL if the input string contains any invalid escape sequence.
   *
   *  `DECODE_KEEP_PLUS`
   *  Do not decode plus ('+') characters into spaces, instead keep them as-is.
   *  This is the default behaviour and the value is only kept for backwards
   *  compatibility.
   *
   *  `DECODE_IF_NEEDED`
   *  Only return a string if any actual decoding was nescessary, otherwise
   *  return NULL but still set the length pointer.
   *
   *  `DECODE_PLUS`
   *  Decode plus ('+') characters into spaces instead of keeping them.
   */
  export function urldecode(input: string, flags?: Maybe<EDecodeFlags>): Maybe<string>

  enum EDecodeFlags {
    DECODE_STRICT = 1,
    DECODE_IF_NEEDED = 2,
    DECODE_KEEP_PLUS = 4,
    DECODE_PLUS = 8,
  }

  export const DECODE_STRICT: typeof EDecodeFlags.DECODE_STRICT
  export const DECODE_IF_NEEDED: typeof EDecodeFlags.DECODE_IF_NEEDED
  export const DECODE_KEEP_PLUS: typeof EDecodeFlags.DECODE_KEEP_PLUS
  export const DECODE_PLUS: typeof EDecodeFlags.DECODE_PLUS

  /**
   * Extract the given named attribute from the header value and perform various
   * decoding quirks.
   *
   * Returns a newly allocated string containing the decoded value of the found
   * named attribute of the input string. If a length pointer is provided, it is
   * set to the length of the decoded string.
   *
   * If a non-zero length is specified, decodes at most length bytes, else
   * decodes until the first null byte.
   *
   * If the input string cannot be parsed, if the named attribute is not found
   * or if memory allocation fails, returns NULL and sets the length to 0.
   *
   * The found attribute value is first non-strictly URL-decoded, then any
   * literal '\"' (backslash, quote) character sequence is replaced with just
   * a quote. This is needed to accomodate for various client specific encodings
   * caused by a lack of clear specification.
   */
  export function header_attribute(input: string, attr?: Maybe<string>): Maybe<string>
}
