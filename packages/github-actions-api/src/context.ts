/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { WebhookEventMap } from '@octokit/webhooks-types'
import { context as ctx } from '@actions/github'
import './env/globals.ts'

type ContextEventPayload =
  | {
      eventName: undefined
      payload: Record<string, never>
    }
  | {
      [K in keyof WebhookEventMap]: {
        eventName: K
        payload: WebhookEventMap[K]
      }
    }[keyof WebhookEventMap]

export type Context = Omit<typeof ctx, 'payload' | 'eventName'> & ContextEventPayload

export const context: Readonly<Context> = Object.create(ctx, Object.getOwnPropertyDescriptors(ctx))
