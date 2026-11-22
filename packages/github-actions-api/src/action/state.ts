/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { getState, saveState } from '../core.ts'

declare global {
  // eslint-disable-next-line @typescript-eslint/no-empty-object-type
  interface ActionState {}
}

// prettier-ignore
type IsGlobalActionState<S> =
  [ActionState] extends [S]
    ? [S] extends [ActionState]
      ? true
      : false
    : false

export class State<T extends ActionState = ActionState> {
  #stateKey = '__ACTION_CUSTOM_STATE__'
  #state: Partial<T> | null = null

  constructor(...args: IsGlobalActionState<T> extends true ? [] : [stateKey: string])
  constructor(stateKey?: string) {
    if (stateKey) {
      if (stateKey === this.#stateKey) {
        throw new Error(`You must use a key other than default "${this.#stateKey}"`)
      }
      this.#stateKey = stateKey
    }
  }

  get stateKey(): string {
    return this.#stateKey
  }

  set(data: Partial<T>): void
  set<K extends keyof T>(key: keyof T, val: T[K]): void
  set(arg1: keyof T | Partial<T>, arg2?: unknown): void {
    if (typeof arg1 === 'object' && arg1 !== null) {
      this.#save(arg1)
    } else if (arg1) {
      this.#save({ [arg1]: arg2 } as Partial<T>)
    }
  }

  get(): Partial<T>
  get<K extends keyof T>(key: keyof T): T[K] | undefined
  get(key?: keyof T): Partial<T> | T[keyof T] | undefined {
    const state = this.#load()

    // prettier-ignore
    return typeof key === 'undefined'
      ? state
      : state[key]
  }

  #save(data: Partial<T>): void {
    this.#state = {
      ...this.#load(),
      ...data,
    }

    saveState(this.#stateKey, JSON.stringify(this.#state))
  }

  #load(): Partial<T> {
    if (this.#state !== null) {
      return this.#state
    }

    const raw = getState(this.#stateKey)
    if (!raw) {
      this.#state = {}
      return this.#state
    }

    try {
      const parsed = JSON.parse(raw)
      this.#state = parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {}
    } catch {
      this.#state = {}
    }

    return this.#state!
  }
}

/**
 * Extends the gobal interface `ActionState` for your own state type:
 *
 * ```ts
 * declare global {
 *   interface ActionState {
 *     myStateProp: number
 *   }
 * }
 * ```
 */
export const state: State = new State()
