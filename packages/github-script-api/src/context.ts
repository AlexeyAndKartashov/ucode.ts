import type { WebhookEventMap } from '@octokit/webhooks-types'
import { context as ctx } from '@actions/github'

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

type ContextTyped = Omit<typeof ctx, 'payload' | 'eventName'> & ContextEventPayload

export const context: Readonly<ContextTyped> = Object.create(ctx, Object.getOwnPropertyDescriptors(ctx))
