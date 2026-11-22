/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import './env/globals.ts'

export * from '@actions/core'

/**
 * For the `core.isDebug()` to work correctly in `act`, add the following to the top level of your workflow.yml:
 *
 * ```yml
 * env:
 *   ACTIONS_STEP_DEBUG: ${{ vars.ACTIONS_STEP_DEBUG }}
 * ```
 *
 * and add `ACTIONS_STEP_DEBUG=true` to your act's `.vars`-file
 *
 * @see https://github.com/nektos/act
 * @see https://github.com/SanjulaGanepola/github-local-actions
 */
export function isAct(): boolean {
  return process.env['ACT'] === 'true'
}

if (isAct()) {
  process.env.RUNNER_ENVIRONMENT = 'self-hosted'

  // https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging#enabling-step-debug-logging
  if (process.env['ACTIONS_STEP_DEBUG'] === 'true') {
    // https://github.com/nektos/act/issues/1006#issuecomment-1497101100
    process.env.RUNNER_DEBUG = '1'
  }
}

export function isSelfHosted(): boolean {
  return process.env.RUNNER_ENVIRONMENT === 'self-hosted'
}
