/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import type { OctokitOptions } from '@octokit/core'
import type { OctokitPlugin } from '@octokit/core/types'
import { getOctokit } from '@actions/github'
import { defaults as defaultGitHubOptions } from '@actions/github/lib/utils'
import { requestLog as requestLogPlugin } from '@octokit/plugin-request-log'
import { retry as retryPlugin } from '@octokit/plugin-retry'
import * as core from '../core.ts'
import { getRetryOptions } from './retry-options.ts'

export type * from './retry-options.ts'

export type InputOptions = {
  /**
   * The GitHub token used to create an authenticated client
   *
   * Setup:
   * ```yml
   * env:
   *   GITHUB_TOKEN: ${{ github.token }}
   * ```
   *
   *
   * Usage:
   * ```ts
   * const token = process.env.GITHUB_TOKEN
   * ```
   */
  token: string

  /**
   * Whether to tell the GitHub client to log details of its requests.
   *
   * Default is to run in debug mode ([`${{ runner.debug }}`](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#runner-context))
   * when the GitHub Actions step [debug logging is turned on](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging#enabling-runner-diagnostic-logging).
   *
   * @default core.isDebug()
   */
  debug?: boolean

  /**
   * An optional user-agent string
   *
   * @default 'github-actions-api'
   */
  userAgent?: string

  /**
   * A comma-separated list of GraphQL API previews to accept
   */
  previews?: string

  // /**
  //  * Either "string" or "json" —how the result will be encoded
  //  *
  //  * @default json
  //  */
  // resultEncoding?: 'string' | 'json'

  /**
   * The number of times to retry a request
   *
   * @default 0
   */
  retries?: number

  /**
   * A status codes that will NOT be retried e.g. [400, 500].
   *
   * No effect unless `retries` is set.
   *
   * Defaut values from from https://github.com/octokit/plugin-retry.js/blob/9a2443746c350b3beedec35cf26e197ea318a261/src/index.ts#L14
   *
   * @default [400, 401, 403, 404, 422]
   */
  retryExemptStatusCodes?: number | ReadonlyArray<number>

  /**
   * An optional GitHub REST API URL to connect to a different GitHub instance.
   *
   * For example, https://my.github-enterprise-server.com/api/v3
   */
  baseUrl?: string
}

export function createOctokit(opts: InputOptions): ReturnType<typeof getOctokit> & {
  /**
   * Returns a wrapped `getOctokit` that inherits default options and plugins.
   * Secondary clients created via the wrapper get the same retry, logging,
   * orchestration ID, and retries count as the pre-built `github` client.
   *
   * - `request` and `retry` are deep-merged so partial overrides
   *   (e.g. `{request: {timeout: 5000}}`) don't clobber inherited values.
   * - `undefined` values in both default and user options are stripped to prevent
   *   accidental clobbering (e.g. GHES `baseUrl`, or `log: undefined` from defaults).
   * - Default plugins (retry, requestLog) are always included; duplicates are skipped.
   */
  getOctokit: (opts: OctokitOptions, ...plugins: OctokitPlugin[]) => ReturnType<typeof getOctokit>
} {
  const token = opts.token

  const { retry, request } = getRetryOptions(
    opts.retries ?? 0,
    opts.retryExemptStatusCodes ? [opts.retryExemptStatusCodes].flat() : [400, 401, 403, 404, 422],
    defaultGitHubOptions,
  )

  const debug = opts.debug || core.isDebug()

  const options: OctokitOptions = {
    log: debug ? console : undefined,
    userAgent: getUserAgentWithOrchestrationId(opts.userAgent || 'github-actions-api'),
    previews: opts.previews?.split(','),
    baseUrl: opts.baseUrl,
    retry,
    request,
  }

  const defaultPlugins: OctokitPlugin[] = [retryPlugin, requestLogPlugin]

  return {
    ...getOctokit(token, options, ...defaultPlugins),
    getOctokit(opts: OctokitOptions, ...plugins: OctokitPlugin[]): ReturnType<typeof getOctokit> {
      return getOctokit(
        token,
        {
          ...stripUndefined(options),
          ...stripUndefined(opts ?? {}),
          request: {
            ...(options?.request ?? {}),
            ...stripUndefined(opts.request ?? {}),
          },
          retry: {
            ...(options?.retry ?? {}),
            ...opts.retry,
            ...stripUndefined(opts.retry ?? {}),
          },
        },
        // Deduplicate: default plugins first, then user plugins that aren't already present
        ...[...defaultPlugins, ...plugins].filter((plugin, idx, plugins) => plugins.indexOf(plugin) === idx),
      )
    },
  }
}

/**
 * Gets the user agent string with orchestration ID appended if available
 * @param userAgent The base user agent string
 * @returns The user agent string with orchestration ID appended if ACTIONS_ORCHESTRATION_ID is set
 */
function getUserAgentWithOrchestrationId(userAgent: string): string {
  const orchestrationId = process.env['ACTIONS_ORCHESTRATION_ID']

  // prettier-ignore
  return orchestrationId
    // Sanitize orchestration ID - replace invalid characters with underscore
    ? `${userAgent} actions_orchestration_id/${orchestrationId.replace(/[^a-zA-Z0-9._-]/g, '_')}`
    : userAgent
}

/**
 * Strip keys whose value is `undefined` so they don't clobber defaults
 * during object spread (e.g. `{baseUrl: undefined}` would wipe a GHES URL).
 */
function stripUndefined<T extends object>(obj: T): T {
  return Object.fromEntries(Object.entries(obj).filter(([, v]) => typeof v !== 'undefined')) as T
}
