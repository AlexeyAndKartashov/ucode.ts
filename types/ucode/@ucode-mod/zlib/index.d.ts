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
  export function deflate(str_or_resource: string, gzip?: boolean, level?: Compressions): string | null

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
  export function inflate(str_or_resource: string): string | null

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
   * @returns {?Deflate}
   *
   * @example
   * // initialize a Zlib deflate stream using default compression
   * const zstrmd = deflater();
   *
   * // initialize a gzip deflate stream using fastest compression
   * const zstrmd = deflater(true, Z_BEST_SPEED);
   */
  export function deflater(gzip?: boolean, level?: Compressions): Deflate | null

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
  export interface Deflate {
    /**
     * Writes a chunk of data to the deflate stream.
     *
     * Input data must be a string, it is internally compressed by the zlib `deflate()` routine,
     * the end result is buffered according to the requested `flush` mode until read via
     * {@link Deflate#read}.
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
    write(src: string, flush?: Flush): boolean | null

    /**
     * Reads a chunk of compressed data from the deflate stream.
     *
     * Returns the current content of the deflate buffer, fed through
     * {@link Deflate#write}.
     *
     * Returns compressed chunk on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method read
     *
     * @returns {?string}
     */
    read(): string | null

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
    error(): string | null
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
   * @returns {?Inflate}
   *
   * @example
   * // initialize an inflate stream
   * const zstrmi = inflater();
   */
  export function inflater(): Inflate | null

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
  export interface Inflate {
    /**
     * Writes a chunk of data to the inflate stream.
     *
     * Input data must be a string, it is internally decompressed by the zlib `inflate()` routine,
     * the end result is buffered according to the requested `flush` mode until read via
     * {@link Inflate#read}.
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
    write(src: string, flush?: Flush): boolean | null

    /**
     * Reads a chunk of decompressed data from the inflate stream.
     *
     * Returns the current content of the inflate buffer, fed through
     * {@link Inflate#write}.
     *
     * Returns decompressed chunk on success.
     *
     * Returns `null` if an error occurred.
     *
     * @method read
     *
     * @returns {?string}
     */
    read(): string | null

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
    error(): string | null
  }

  /**
   * Constants representing predefined compression levels.
   *
   * Z_DEFAULT_COMPRESSION - default compromise between speed and compression (currently equivalent to level 6).
   */
  export const Z_NO_COMPRESSION: number
  export const Z_BEST_SPEED: number
  export const Z_BEST_COMPRESSION: number
  export const Z_DEFAULT_COMPRESSION: number

  type Compressions = typeof Z_NO_COMPRESSION | typeof Z_BEST_SPEED | typeof Z_BEST_COMPRESSION | typeof Z_DEFAULT_COMPRESSION

  /**
   * Constants representing flush options.
   */
  export const Z_NO_FLUSH: number
  export const Z_PARTIAL_FLUSH: number
  export const Z_SYNC_FLUSH: number
  export const Z_FULL_FLUSH: number
  export const Z_FINISH: number

  type Flush = typeof Z_NO_FLUSH | typeof Z_PARTIAL_FLUSH | typeof Z_SYNC_FLUSH | typeof Z_FULL_FLUSH | typeof Z_FINISH
}
