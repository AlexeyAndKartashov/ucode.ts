/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { OctokitOptions } from '@octokit/core'
import type { RequestRequestOptions } from '@octokit/types'
import * as core from '../core.ts'

export type RetryOptions = {
  doNotRetry?: number[]
  enabled?: boolean
}

export function getRetryOptions(
  retries: number,
  exemptStatusCodes: number[],
  defaultOptions: OctokitOptions,
): { retry: RetryOptions; request: RequestRequestOptions | undefined } {
  if (retries <= 0) {
    return {
      retry: { enabled: false },
      request: defaultOptions.request,
    }
  }

  const retryOptions: RetryOptions = {
    enabled: true,
  }

  if (exemptStatusCodes.length > 0) {
    retryOptions.doNotRetry = exemptStatusCodes
  }

  // The GitHub type has some defaults for `options.request`
  // see: https://github.com/actions/toolkit/blob/4fbc5c941a57249b19562015edbd72add14be93d/packages/github/src/utils.ts#L15
  // We pass these in here so they are not overidden.
  const requestOptions: RequestRequestOptions = {
    ...defaultOptions.request,
    retries,
  }

  core.debug(
    `GitHub client configured with: (retries: ${requestOptions['retries']}, retry-exempt-status-code: ${
      retryOptions.doNotRetry ?? 'octokit default: [400, 401, 403, 404, 422]'
    })`,
  )

  return { retry: retryOptions, request: requestOptions }
}
