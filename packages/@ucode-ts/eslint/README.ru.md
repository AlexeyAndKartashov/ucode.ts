[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/eslint/README.md) | **Russian**

# @ucode-ts/eslint

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Плоская конфигурация ESLint для TypeScript, компилируемого в OpenWrt ucode.
Она включает рекомендуемые правила ESLint и TypeScript, а также обнаруживает
синтаксис и API JavaScript, не поддерживаемые ucode: `typeof` во время
выполнения, `instanceof`, классы, аксессоры, асинхронные функции и `await`,
генераторы, `using`, метки и стандартные символы, например `Symbol.iterator`.
Кроме того, конфигурация запрещает неявные обращения к `undefined` и
`arguments`.

Правило `ucode-ts/no-unsupported-regexp-syntax` проверяет статически
известные регулярные выражения на распространённые конструкции, не
поддерживаемые движком ucode на основе ERE. Оно обнаруживает lookaround,
именованные и не захватывающие группы, встроенные модификаторы, ленивые и
possessive-квантификаторы, а также неподдерживаемые escape-последовательности.
Проверяются regexp-литералы и статически известные строковые аргументы и
шаблонные строки, передаваемые в `regexp()`; динамические шаблоны проверить
нельзя. Когда возможно, диагностика подсказывает альтернативу — например,
обычную захватывающую группу вместо не захватывающей. Это целевая проверка
известных несовместимостей, а не полный парсер ERE.

Ограничения не относятся к запросам типов (например, `typeof value` в
аннотации типа), обычным методам `get()` и `set()`, а также вызовам
предоставленного проектом `Symbol()`. Конфигурация также разрешает
форму импорта модулей ucode `import fs = require('fs')` и `self`/`_self` в
качестве псевдонимов `this`. ESLint не заменяет проверку типов: доступные
глобальные объекты и модули определяются конфигурацией `tsconfig` для ucode.

```sh
npm i -D @ucode-ts/eslint eslint typescript
```

## Конфигурации

Экспорт по умолчанию предназначен для файлов ucode в `ts/` и исключает
`dist/`. Используйте его напрямую, если такая структура подходит проекту:

```ts
import ucode from '@ucode-ts/eslint'

export default ucode
```

Также пакет экспортирует три массива конфигураций:

- `base` — все правила совместимости с ucode и рекомендуемые правила
  TypeScript без фильтра по файлам. Используйте его, чтобы самостоятельно
  указать файлы, к которым применять правила.
- `lib` — те же правила с фильтром `src/**/*.{ts,cts,mts,tsx}` для библиотек, исходный код которых находится в `src/`.
- Экспорт по умолчанию — те же правила с фильтром `ts/**/*.{ts,cts,mts,tsx}`.

Например, для библиотеки подключите `lib` в плоской конфигурации и задайте
`tsconfigRootDir`, равный каталогу пакета:

```ts
import { lib } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(...lib, {
  languageOptions: {
    parserOptions: {
      tsconfigRootDir: import.meta.dirname,
    },
  },
})
```

Если в проекте есть инструменты Node.js, применяйте к ним `@aak-core/eslint`,
а `base` — только к файлам, выполняемым в ucode. Установите
`@aak-core/eslint` как прямую зависимость для разработки:

```ts
import core from '@aak-core/eslint'
import { base } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(
  {
    extends: core,
    files: ['**/*.ts'],
    ignores: ['src/**/*.ts'], // Исключите исходники ucode из правил для Node.js.
  },
  {
    extends: base,
    files: ['src/**/*.ts'], // Укажите шаблон, соответствующий всем исходникам ucode.
  },
)
```

Для работы пакета требуется Node.js 24.16 или новее. В Node.js 24.16 или новее выполните
`pnpm exec eslint --flag unstable_native_nodejs_ts_config .`, чтобы нативно
загрузить конфигурацию TypeScript. Команда также работает в более новых
версиях Node.js, включая Node.js 26.

Если интеграция редактора (например,
расширение ESLint для VS Code) сообщает, что для загрузки `eslint.config.ts`
нужна библиотека `jiti`, установите её как dev-зависимость в проекте, который
использует эту конфигурацию: `npm i -D jiti`. Эта ошибка редактора связана со
способом загрузки конфига, а не с требованием Node.js 24; расширение может не
использовать флаг нативной загрузки TypeScript-конфигурации, доступный CLI.
