/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * # Zlib bindings
 *
 * ***Openwrt-package doesn't exists for this module!**
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/zlib.c source}
 *
 * The `zlib` module provides single-call and stream-oriented functions for interacting with zlib data.
 *
 * CHUNK is simply the buffer size for feeding data to and pulling data from
 * the zlib routines. Larger buffer sizes would be more efficient, especially
 * for inflate(). If the memory is available, buffers sizes on the order of
 * 128K or 256K bytes should be used.
 */

declare module 'zlib' {
  import type { Maybe, ValueOf } from '@ucode-ts/types'
  import type { ErrorReturnType } from '@types-owrt/owrt/types'

  /**
   * Compresses data in Zlib or gzip format.
   *
   * If the input argument is a plain string, it is directly compressed.
   *
   * If an array, object or resource value is given, this function will attempt to
   * invoke a `read()` method on it to read chunks of input text to incrementally
   * compress. Reading will stop if the object's `read()` method returns
   * either `null` or an empty string.
   *
   * Throws an exception on errors.
   *
   * Returns the compressed data.
   *
   * @function deflate
   *
   * @param {string} str_or_resource
   * The string or resource object to be compressed.
   *
   * @param {?boolean} [gzip=false]
   * Add a gzip header if true (creates a gzip-compliant output, otherwise defaults to Zlib)
   *
   * @param {?number} [level=Z_DEFAULT_COMPRESSION]
   * The compression level (0-9).
   *
   * @returns {?string}
   *
   * @example
   * // deflate content using default compression
   * const deflated = deflate(content);
   *
   * // deflate content using fastest compression
   * const deflated = deflate(content, Z_BEST_SPEED);
   */
  export function deflate(
    str_or_resource: string | Readable,
    gzip?: Maybe<boolean>,
    level?: Maybe<ValueOf<typeof CompessionLevel>>,
  ): Maybe<string>

  /**
   * Decompresses data in Zlib or gzip format.
   *
   * If the input argument is a plain string, it is directly decompressed.
   *
   * If an array, object or resource value is given, this function will attempt to
   * invoke a `read()` method on it to read chunks of input text to incrementally
   * decompress. Reading will stop if the object's `read()` method returns
   * either `null` or an empty string.
   *
   * Throws an exception on errors.
   *
   * Returns the decompressed data.
   *
   * @function inflate
   *
   * @param {string} str_or_resource
   * The string or resource object to be parsed as JSON.
   *
   * @returns {?string}
   */
  export function inflate(str_or_resource: string | Readable): Maybe<string>

  /**
   * Initializes a deflate stream.
   *
   * Returns a stream handle on success.
   *
   * Returns `null` if an error occurred.
   *
   * @function deflater
   *
   * @param {?boolean} [gzip=false]
   * Add a gzip header if true (creates a gzip-compliant output, otherwise defaults to Zlib)
   *
   * @param {?number} [level=Z_DEFAULT_COMPRESSION]
   * The compression level (0-9).
   *
   * @returns {?IZlibDeflate}
   *
   * @example
   * // initialize a Zlib deflate stream using default compression
   * const zstrmd = deflater();
   *
   * // initialize a gzip deflate stream using fastest compression
   * const zstrmd = deflater(true, Z_BEST_SPEED);
   */
  export function deflater(gzip?: Maybe<boolean>, level?: Maybe<ValueOf<typeof CompessionLevel>>): Maybe<IZlibDeflate>

  interface IWithError {
    /**
     * Queries error information.
     *
     * Returns a string containing a description of the last occurred error or
     * `null` if there is no error information.
     *
     * @method error
     *
     *
     * @returns {?string}
     */
    error(): ErrorReturnType
  }

  /**
   * Represents a handle for interacting with a deflate stream initiated by deflater().
   *
   * @see {@link deflater|deflater()}
   *
   * @example
   *
   * const zstrmd = deflater(…);
   *
   * for (let data = ...; data; data = ...) {
   * 	zstrmd.write(data, Z_PARTIAL_FLUSH);	// write uncompressed data to stream
   * 	if (foo)
   * }
   *
   * // terminate the stream at the end of data input to complete a valid archive
   * zstrmd.write(last_data, Z_FINISH);
   * defl = ztrmd.read();
   *
   * zstrmd.error();
   */
  export interface IZlibDeflate extends IWithError {
    /**
     * Writes a chunk of data to the deflate stream.
     *
     * Input data must be a string, it is internally compressed by the zlib `deflate()` routine,
     * the end result is buffered according to the requested `flush` mode until read via
     * {@link IZlibDeflate#read}.
     * Valid `flush` values are `Z_NO_FLUSH` (the default),
     * `Z_SYNC_FLUSH, Z_PARTIAL_FLUSH, Z_FULL_FLUSH, Z_FINISH`.
     * If `flush` is `Z_FINISH` then no more data can be written to the stream.
     * Refer to the {@link https://zlib.net/manual.html Zlib manual} for details
     * on each flush mode.
     *
     * Returns `true` on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method write
     *
     * @param {string} src
     * The string of data to deflate.
     *
     * @param {?number} [flush=Z_NO_FLUSH]
     * The zlib flush mode.
     *
     * @returns {?boolean}
     */
    write(src: string, flush?: Maybe<ValueOf<typeof FlushOption>>): Maybe<boolean>

    /**
     * Reads a chunk of compressed data from the deflate stream.
     *
     * Returns the current content of the deflate buffer, fed through
     * {@link IZlibDeflate#write}.
     *
     * Returns compressed chunk on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method read
     *
     * @returns {?string}
     */
    read(): Maybe<string>
  }

  /**
   * Initializes an inflate stream. Can process either Zlib or gzip data.
   *
   * Returns a stream handle on success.
   *
   * Returns `null` if an error occurred.
   *
   * @function inflater
   *
   * @returns {?IZlibInflate}
   *
   * @example
   * // initialize an inflate stream
   * const zstrmi = inflater();
   */
  export function inflater(): Maybe<IZlibInflate>

  /**
   * Represents a handle for interacting with an inflate stream initiated by inflater().
   *
   * @see {@link inflater|inflater()}
   *
   * @example
   *
   * const zstrmi = inflater();
   *
   * for (let data = ...; data; data = ...) {
   * 	zstrmi.write(data, Z_SYNC_FLUSH);	// write compressed data to stream
   * 	if (foo)
   * }
   *
   * zstrmi.error();
   */
  export interface IZlibInflate extends IWithError {
    /**
     * Writes a chunk of data to the inflate stream.
     *
     * Input data must be a string, it is internally decompressed by the zlib `inflate()` routine,
     * the end result is buffered according to the requested `flush` mode until read via
     * {@link IZlibInflate#read}.
     * Valid `flush` values are `Z_NO_FLUSH` (the default), `Z_SYNC_FLUSH, Z_FINISH`.
     * If `flush` is `Z_FINISH` then no more data can be written to the stream.
     * Refer to the {@link https://zlib.net/manual.html Zlib manual} for details
     * on each flush mode.
     *
     * Returns `true` on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method write
     *
     * @param {string} src
     * The string of data to inflate.
     *
     * @param {?number} [flush=Z_NO_FLUSH]
     * The zlib flush mode.
     *
     * @returns {?boolean}
     */
    write(src: string, flush?: Maybe<ValueOf<Pick<typeof FlushOption, 'Z_NO_FLUSH' | 'Z_SYNC_FLUSH' | 'Z_FINISH'>>>): Maybe<boolean>

    /**
     * Reads a chunk of decompressed data from the inflate stream.
     *
     * Returns the current content of the inflate buffer, fed through
     * {@link IZlibInflate#write}.
     *
     * Returns decompressed chunk on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method read
     *
     * @returns {?string}
     */
    read(): Maybe<string>
  }

  /**
   * Constants representing predefined compression levels.
   */
  const CompessionLevel: {
    Z_NO_COMPRESSION: 0
    Z_BEST_SPEED: 1
    Z_BEST_COMPRESSION: 9
    Z_DEFAULT_COMPRESSION: -1
  }

  export const Z_NO_COMPRESSION: typeof CompessionLevel.Z_NO_COMPRESSION
  export const Z_BEST_SPEED: typeof CompessionLevel.Z_BEST_SPEED
  export const Z_BEST_COMPRESSION: typeof CompessionLevel.Z_BEST_COMPRESSION
  /** Default compromise between speed and compression (currently equivalent to level 6). */
  export const Z_DEFAULT_COMPRESSION: typeof CompessionLevel.Z_DEFAULT_COMPRESSION

  /**
   * Constants representing flush options.
   */
  const FlushOption: {
    Z_NO_FLUSH: 0
    Z_PARTIAL_FLUSH: 1
    Z_SYNC_FLUSH: 2
    Z_FULL_FLUSH: 3
    Z_FINISH: 4
  }

  export const Z_NO_FLUSH: typeof FlushOption.Z_NO_FLUSH
  export const Z_PARTIAL_FLUSH: typeof FlushOption.Z_PARTIAL_FLUSH
  export const Z_SYNC_FLUSH: typeof FlushOption.Z_SYNC_FLUSH
  export const Z_FULL_FLUSH: typeof FlushOption.Z_FULL_FLUSH
  export const Z_FINISH: typeof FlushOption.Z_FINISH
}
