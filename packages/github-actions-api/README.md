**English** | [Russian](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/github-actions-api/README.ru.md)

# github-actions-api

Node.js wrapper package that exposes the GitHub Actions toolkit APIs through
individual package subpaths. Use it in a GitHub Action instead of installing
each `@actions/*` module directly.

```sh
npm i github-actions-api
```

```ts
import * as core from 'github-actions-api/core'
import { action } from 'github-actions-api/action'
import { context } from 'github-actions-api/context'
```

Available subpaths cover `action`, `env`, `octokit` (also available as
`github`), `artifact`, `attest`, `cache`, `context`, `core`, `exec`, `glob`,
`http-client`, `io`, and `tool-cache`. `env/globals` provides GitHub Actions
environment declarations for TypeScript. These APIs run in Node.js Actions,
not in ucode or a browser.
