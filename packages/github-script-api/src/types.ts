import * as artifact from '@actions/artifact'
import * as attest from '@actions/attest'
import * as cache from '@actions/cache'
import * as core from '@actions/core'
import * as exec from '@actions/exec'
import * as glob from '@actions/glob'
import * as httpClient from '@actions/http-client'
import * as io from '@actions/io'
import * as toolCache from '@actions/tool-cache'
import { getOctokit } from '@actions/github'
import { context } from './context.ts'

export type * from '@actions/artifact'
export type * from '@actions/attest'
export type * from '@actions/cache'
export type * from '@actions/core'
export type * from '@actions/exec'
export type * from '@actions/glob'
export type * from '@actions/github'
export type * from '@actions/http-client'
export type * from '@actions/io'
export type * from '@actions/tool-cache'

export type InputOptions = {
  /**
   * The GitHub token used to create an authenticated client (`${{ github.token }}`)
   *
   * @default process.env.GITHUB_TOKEN
   */
  githubToken?: string

  /**
   * Whether to tell the GitHub client to log details of its requests.
   *
   * Default is to run in debug mode ([`${{ runner.debug }}`](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts#runner-context))
   * when the GitHub Actions step [debug logging is turned on](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging#enabling-runner-diagnostic-logging).
   *
   * @default core.isDebug() || process.env['ACTIONS_RUNNER_DEBUG'] === '1'
   */
  debug?: boolean

  /**
   * An optional user-agent string
   *
   * @default 'actions/github-script'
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

export type AsyncFunctionArguments = {
  attest: typeof attest
  artifact: Omit<typeof artifact, 'default'> & {
    client: (typeof artifact)['default']
  }
  context: typeof context
  getOctokit: typeof getOctokit
  github: ReturnType<typeof getOctokit>
  octokit: ReturnType<typeof getOctokit>
  core: typeof core
  exec: typeof exec
  glob: typeof glob
  io: typeof io
  httpClient: typeof httpClient
  cache: typeof cache
  toolCache: typeof toolCache
}
