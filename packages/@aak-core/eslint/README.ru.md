[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-core/eslint/README.md) | **Russian**

# @aak-core/eslint

Плоская конфигурация ESLint для JavaScript и TypeScript. Использует рекомендуемые правила ESLint и typescript-eslint и отключает правила, конфликтующие с Prettier. Не запускает Prettier и не требует наличия проекта TypeScript для проверки.

```sh
npm i -D @aak-core/eslint eslint typescript
```

В `eslint.config.ts`:

```ts
import config from '@aak-core/eslint'

export default config
```

В Node.js 24 выполните `pnpm exec eslint --flag unstable_native_nodejs_ts_config .`, чтобы нативно загрузить конфигурацию TypeScript. Явное использование `any` выдаёт предупреждение; неиспользуемые параметры с именами, начинающимися на `_`, разрешены. Если проверяете JavaScript с API Node.js или браузера, настройте глобальные переменные соответствующей среды отдельно.
