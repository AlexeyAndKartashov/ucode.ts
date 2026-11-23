[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/github-actions-api/README.md) | **Russian**

# github-actions-api

Пакет-обёртка для Node.js, который предоставляет API набора инструментов GitHub Actions через отдельные подмодули. Используйте его в GitHub Action вместо установки каждого модуля `@actions/*` по отдельности.

```sh
npm i github-actions-api
```

```ts
import * as core from 'github-actions-api/core'
import { action } from 'github-actions-api/action'
import { context } from 'github-actions-api/context'
```

Доступны подмодули `action`, `env`, `octokit` (также доступен как `github`), `artifact`, `attest`, `cache`, `context`, `core`, `exec`, `glob`, `http-client`, `io` и `tool-cache`. `env/globals` содержит объявления глобальных переменных окружения GitHub Actions для TypeScript. Эти API выполняются в GitHub Actions на Node.js, а не в ucode или браузере.
