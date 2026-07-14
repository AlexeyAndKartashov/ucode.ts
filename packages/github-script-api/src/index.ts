import type { RequestRequestOptions } from '@octokit/types'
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
import { defaults as defaultGitHubOptions } from '@actions/github/lib/utils'
import { requestLog } from '@octokit/plugin-request-log'
import { retry } from '@octokit/plugin-retry'
import { context } from './context.ts'
import { createConfiguredGetOctokit } from './create-configured-getoctokit.ts'
import { type RetryOptions, getRetryOptions } from './retry-options.ts'
import type { AsyncFunctionArguments, InputOptions } from './types.ts'

export type * from './types.ts'

type Options = {
  log?: Console
  userAgent?: string
  baseUrl?: string
  previews?: string[]
  retry?: RetryOptions
  request?: RequestRequestOptions
}

type Json = string | number | boolean | { [k: string]: Json } | readonly Json[]

export async function githubScript(inputs: InputOptions, action: (args: AsyncFunctionArguments) => Promise<Json>): Promise<void> {
  const token = inputs.githubToken || process.env['GITHUB_TOKEN']

  if (!token) {
    throw new Error(
      `\`process.env.GITHUB_TOKEN\` not found. You may pass it by:
\`\`\`yaml
env:
  GITHUB_TOKEN: \${{ github.token }}
\`\`\`
`,
    )
  }

  const debug = inputs.debug || core.isDebug() || process.env['ACTIONS_RUNNER_DEBUG'] === '1'
  const userAgent = inputs.userAgent || 'actions/github-script'
  const previews = inputs.previews
  const baseUrl = inputs.baseUrl
  const retries = inputs.retries ?? 0
  const exemptStatusCodes = inputs.retryExemptStatusCodes ? [inputs.retryExemptStatusCodes].flat() : [400, 401, 403, 404, 422]

  const [retryOpts, requestOpts] = getRetryOptions(retries, exemptStatusCodes, defaultGitHubOptions)

  const finalUserAgent = getUserAgentWithOrchestrationId(userAgent)

  const opts: Options = {
    log: debug ? console : undefined,
    userAgent: finalUserAgent,
    previews: previews ? previews.split(',') : undefined,
    retry: retryOpts,
    request: requestOpts,
  }

  // Setting `baseUrl` to undefined will prevent the default value from being used
  // https://github.com/actions/github-script/issues/436
  if (baseUrl) {
    opts.baseUrl = baseUrl
  }

  const github = getOctokit(token, opts, retry, requestLog)

  // Wrap getOctokit so secondary clients inherit retry, logging,
  // orchestration ID, and the action's retries input.
  // Deep-copy opts to prevent shared references with the primary client.
  const configuredGetOctokit = createConfiguredGetOctokit(
    getOctokit,
    { ...opts, retry: { ...opts.retry }, request: { ...opts.request } },
    retry,
    requestLog,
  )

  try {
    const result = await action({
      attest,
      artifact: (() => {
        const { default: client, ...rest } = artifact
        return { ...rest, client }
      })(),
      github,
      octokit: github,
      getOctokit: configuredGetOctokit,
      context,
      core,
      exec,
      glob,
      io,
      httpClient,
      cache,
      toolCache,
    })

    if (typeof result !== 'undefined') {
      const output = typeof result === 'string' ? result : JSON.stringify(result)
      core.setOutput('result', output)
    }
  } catch (err) {
    console.error(err)
    core.setFailed(`Unhandled error: ${err}`)
  }
}

/**
 * Gets the user agent string with orchestration ID appended if available
 * @param userAgent The base user agent string
 * @returns The user agent string with orchestration ID appended if ACTIONS_ORCHESTRATION_ID is set
 */
function getUserAgentWithOrchestrationId(userAgent: string): string {
  const orchestrationId = process.env['ACTIONS_ORCHESTRATION_ID']
  if (!orchestrationId) {
    return userAgent
  }

  // Sanitize orchestration ID - replace invalid characters with underscore
  const sanitized = orchestrationId.replace(/[^a-zA-Z0-9._-]/g, '_')

  return `${userAgent} actions_orchestration_id/${sanitized}`
}
