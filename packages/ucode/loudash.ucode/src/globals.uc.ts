/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

declare global {
  interface SymbolConstructor {
    /**
     * A reference to the prototype.
     */
    // readonly prototype: Symbol;

    /**
     * Returns a new unique Symbol value.
     * @param  description Description of the new Symbol object.
     */
    (description?: string | number): symbol

    // /**
    //  * Returns a Symbol object from the global symbol registry matching the given key if found.
    //  * Otherwise, returns a new symbol with this key.
    //  * @param key key to search for.
    //  */
    // for(key: string): symbol

    // /**
    //  * Returns a key from the global symbol registry matching the given Symbol if found.
    //  * Otherwise, returns a undefined.
    //  * @param sym Symbol to find the key for.
    //  */
    // keyFor(sym: symbol): string | undefined;
  }

  interface IGlobal {
    readonly Symbol: typeof Symbol
  }
}

export const SymbolPrefix = '\x01-symbol-\x01-'

const SymbolPrefixLen = length(SymbolPrefix)

export function isStringSymbolPrefixed(str: unknown): str is symbol {
  return substr(str as string, 0, SymbolPrefixLen) === SymbolPrefix
}

let symbolsCount = 0

// @ts-expect-error: The polyfill installs the global once; consumers see it as readonly.
global.Symbol = (description?: string | number): symbol => {
  return `${SymbolPrefix}${description || ''}${symbolsCount++}` as unknown as symbol
}
