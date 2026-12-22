[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/eslint/README.md) | **Russian**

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

Для работы пакета требуется Node.js 24.16 или новее. В Node.js 24.16 или новее выполните `pnpm exec eslint --flag unstable_native_nodejs_ts_config .`, чтобы нативно загрузить конфигурацию TypeScript. Команда также работает в более новых версиях Node.js, включая Node.js 26.

Если интеграция редактора (например, расширение ESLint для VS Code) сообщает, что для загрузки `eslint.config.ts` нужна библиотека `jiti`, установите её как dev-зависимость в проекте, который использует эту конфигурацию: `npm i -D jiti`. Эта ошибка редактора связана со способом загрузки конфига, а не с требованием Node.js 24; расширение может не использовать флаг нативной загрузки TypeScript-конфигурации, доступный CLI.
