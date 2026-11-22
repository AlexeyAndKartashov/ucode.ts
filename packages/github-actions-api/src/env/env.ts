/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

export interface GithubEnv {
  /**
   * Always set to `true`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  CI: 'true'

  /**
   * The name of the action currently running, or the [`id`](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_idstepsid) of a step. For example, for an action, `__repo-owner_name-of-action-repo`.
   *
   * GitHub removes special characters, and uses the name `__run` when the current step runs a script without an `id`. If you use the same script or action more than once in the same job, the name will include a suffix that consists of the sequence number preceded by an underscore. For example, the first script you run will have the name `__run`, and the second script will be named `__run_2`. Similarly, the second invocation of `actions/checkout` will be `actionscheckout2`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTION: string

  /**
   * The path where an action is located. This property is only supported in composite actions. You can use this path to change directories to where the action is located and access other files in that same repository. For example, `/home/runner/work/_actions/repo-owner/name-of-action-repo/v1`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTION_PATH: string

  /**
   * For a step executing an action, this is the owner and repository name of the action. For example, `actions/checkout`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTION_REPOSITORY: string

  /**
   * Always set to `true` when GitHub Actions is running the workflow. You can use this variable to differentiate when tests are being run locally or by GitHub Actions.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTIONS: string

  /**
   * The name of the person or app that initiated the workflow. For example, `octocat`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTOR: string

  /**
   * The account ID of the person or app that triggered the initial workflow run. For example, `1234567`. Note that this is different from the actor username.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ACTOR_ID: string

  /**
   * Returns the API URL. For example: `https://api.github.com`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_API_URL: string

  /**
   * The name of the base ref or target branch of the pull request in a workflow run. This is only set when the event that triggers a workflow run is either `pull_request` or `pull_request_target`. For example, `main`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_BASE_REF: string

  /**
   * The path on the runner to the file that sets variables from workflow commands. The path to this file is unique to the current step and changes for each step in a job. For example, `/home/runner/work/_temp/_runner_file_commands/set_env_87406d6e-4979-4d42-98e1-3dab1f48b13a`. For more information, see [Workflow commands for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#setting-an-environment-variable).
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_ENV: string

  /**
   * The name of the event that triggered the workflow. For example, `workflow_dispatch`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_EVENT_NAME: string

  /**
   * The path to the file on the runner that contains the full event webhook payload. For example, `/github/workflow/event.json`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_EVENT_PATH: string

  /**
   * Returns the GraphQL API URL. For example: `https://api.github.com/graphql`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_GRAPHQL_URL: string

  /**
   * The head ref or source branch of the pull request in a workflow run. This property is only set when the event that triggers a workflow run is either `pull_request` or `pull_request_target`. For example, `feature-branch-1`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_HEAD_REF: string

  /**
   * The [job_id](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax#jobsjob_id) of the current job. For example, `greeting_job`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_JOB: string

  /**
   * The path on the runner to the file that sets the current step's outputs from workflow commands. The path to this file is unique to the current step and changes for each step in a job. For example, `/home/runner/work/_temp/_runner_file_commands/set_output_a50ef383-b063-46d9-9157-57953fc9f3f0`. For more information, see [Workflow commands for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#setting-an-output-parameter).
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_OUTPUT: string

  /**
   * The path on the runner to the file that sets system `PATH` variables from workflow commands. The path to this file is unique to the current step and changes for each step in a job. For example, `/home/runner/work/_temp/_runner_file_commands/add_path_899b9445-ad4a-400c-aa89-249f18632cf5`. For more information, see [Workflow commands for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#adding-a-system-path).
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_PATH: string

  /**
   * The fully-formed ref of the branch or tag that triggered the workflow run. For workflows triggered by `push`, this is the branch or tag ref that was pushed. For workflows triggered by `pull_request` that were not merged, this is the pull request merge branch. If the pull request was merged, this is the branch it was merged into. For workflows triggered by `release`, this is the release tag created. For other triggers, this is the branch or tag ref that triggered the workflow run. This is only set if a branch or tag is available for the event type. The ref given is fully-formed, meaning that for branches the format is `refs/heads/<branch_name>`. For pull request events except `pull_request_target` that were not merged, it is `refs/pull/<pr_number>/merge`. `pull_request_target` events have the `ref` from the base branch. For tags it is `refs/tags/<tag_name>`. For example, `refs/heads/feature-branch-1`. For more information about pull request merge branches, see [Pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests#pull-request-refs-and-merge-branches).
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REF: string

  /**
   * The short ref name of the branch or tag that triggered the workflow run. This value matches the branch or tag name shown on GitHub. For example, `feature-branch-1`.
   *
   * For pull requests that were not merged, the format is `<pr_number>/merge`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REF_NAME: string

  /**
   * `true` if branch protections or [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/managing-rulesets-for-a-repository) are configured for the ref that triggered the workflow run.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REF_PROTECTED: string

  /**
   * The type of ref that triggered the workflow run. Valid values are `branch` or `tag`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REF_TYPE: string

  /**
   * The owner and repository name. For example, `octocat/Hello-World`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REPOSITORY: string

  /**
   * The ID of the repository. For example, `123456789`. Note that this is different from the repository name.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REPOSITORY_ID: string

  /**
   * The repository owner's name. For example, `octocat`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REPOSITORY_OWNER: string

  /**
   * The repository owner's account ID. For example, `1234567`. Note that this is different from the owner's name.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_REPOSITORY_OWNER_ID: string

  /**
   * The number of days that workflow run logs and artifacts are kept. For example, `90`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_RETENTION_DAYS: string

  /**
   * A unique number for each attempt of a particular workflow run in a repository. This number begins at 1 for the workflow run's first attempt, and increments with each re-run. For example, `3`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_RUN_ATTEMPT: string

  /**
   * A unique number for each workflow run within a repository. This number does not change if you re-run the workflow run. For example, `1658821493`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_RUN_ID: string

  /**
   * A unique number for each run of a particular workflow in a repository. This number begins at 1 for the workflow's first run, and increments with each new run. This number does not change if you re-run the workflow run. For example, `3`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_RUN_NUMBER: string

  /**
   * The URL of the GitHub server. For example: `https://github.com`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_SERVER_URL: string

  /**
   * The commit SHA that triggered the workflow. The value of this commit SHA depends on the event that triggered the workflow. For more information, see [Events that trigger workflows](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows). For example, `ffac537e6cbbf934b08745a378932722df287a53`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_SHA: string

  /**
   * The path on the runner to the file that contains job summaries from workflow commands. The path to this file is unique to the current step and changes for each step in a job. For example, `/home/runner/_layout/_work/_temp/_runner_file_commands/step_summary_1cb22d7f-5663-41a8-9ffc-13472605c76c`. For more information, see [Workflow commands for GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-commands#adding-a-job-summary).
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_STEP_SUMMARY: string

  /**
   * The username of the user that initiated the workflow run. If the workflow run is a re-run, this value may differ from `github.actor`. Any workflow re-runs will use the privileges of `github.actor`, even if the actor initiating the re-run (`github.triggering_actor`) has different privileges.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_TRIGGERING_ACTOR: string

  /**
   * The name of the workflow. For example, `My test workflow`. If the workflow file doesn't specify a `name`, the value of this variable is the full path of the workflow file in the repository.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_WORKFLOW: string

  /**
   * The ref path to the workflow. For example, `octocat/hello-world/.github/workflows/my-workflow.yml@refs/heads/my_branch`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_WORKFLOW_REF: string

  /**
   * The commit SHA for the workflow file.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_WORKFLOW_SHA: string

  /**
   * The default working directory on the runner for steps, and the default location of your repository when using the [`checkout`](https://github.com/actions/checkout) action. For example, `/home/runner/work/my-repo-name/my-repo-name`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  GITHUB_WORKSPACE: string

  /**
   * The architecture of the runner executing the job. Possible values are `X86`, `X64`, `ARM`, or `ARM64`.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_ARCH: 'X86' | 'X64' | 'ARM' | 'ARM64'

  /**
   * This is set only if [debug logging](https://docs.github.com/en/actions/how-tos/monitor-workflows/enable-debug-logging) is enabled, and always has the value of `1`. It can be useful as an indicator to enable additional debugging or verbose logging in your own job steps.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_DEBUG?: '1'

  /**
   * The environment of the runner executing the job. Possible values are: `github-hosted` for GitHub-hosted runners provided by GitHub, and `self-hosted` for self-hosted runners configured by the repository owner.
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_ENVIRONMENT: 'github-hosted' | 'self-hosted'

  /**
   * The name of the runner executing the job. This name may not be unique in a workflow run as runners at the repository and organization levels could use the same name. For example, `Hosted Agent`
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_NAME: string

  /**
   * The operating system of the runner executing the job. Possible values are `Linux`, `Windows`, or `macOS`. For example, `Windows`
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_OS: 'Linux' | 'Windows' | 'macOS'

  /**
   * The path to a temporary directory on the runner. This directory is emptied at the beginning and end of each job. Note that files will not be removed if the runner's user account does not have permission to delete them. For example, `D:\a\_temp`
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_TEMP: string

  /**
   * The path to the directory containing preinstalled tools for GitHub-hosted runners. For more information, see [GitHub-hosted runners](https://docs.github.com/en/actions/concepts/runners/github-hosted-runners#preinstalled-software-for-github-owned-images). For example, `C:\hostedtoolcache\windows`
   *
   * @see https://docs.github.com/en/actions/reference/workflows-and-actions/variables#default-environment-variables
   */
  RUNNER_TOOL_CACHE: string
}
