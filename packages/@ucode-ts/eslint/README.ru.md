[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/eslint/README.md) | **Russian**

# @ucode-ts/eslint

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Плоская конфигурация ESLint для TypeScript, компилируемого в OpenWrt ucode. Она расширяет `@aak-core/eslint` и обнаруживает синтаксис и API JavaScript за пределами подмножества ucode, используемого этим инструментарием: `typeof` во время выполнения, `instanceof`, классы, аксессоры, асинхронные функции и `await`, генераторы, `using`, метки и стандартные символы, например `Symbol.iterator`.

Правило `ucode-ts/no-unsupported-regexp-syntax` проверяет статически известные регулярные выражения и ищет распространённые конструкции, не поддерживаемые движком ucode на основе ERE: lookaround, именованные и не захватывающие группы, встроенные модификаторы, ленивые и possessive-квантификаторы. Оно также проверяет строковые аргументы `regexp()` и шаблонные строки без интерполяции. Динамические шаблоны проверить нельзя. Когда возможно, диагностика подсказывает альтернативу — например, обычную захватывающую группу вместо не захватывающей. Это целевая проверка известных несовместимостей, а не полный парсер ERE.

Эти ограничения не относятся к запросам типов (например, `typeof value` в аннотации типа), файлам `.d.ts`, обычным методам `get()` и `set()`, а также вызовам предоставленного проектом `Symbol()`. Конфигурация также разрешает форму импорта модулей ucode `import fs = require('fs')` и `self` в качестве псевдонима `this`. ESLint не заменяет проверку типов: доступные глобальные объекты и модули определяются конфигурацией `tsconfig` для ucode.

```sh
npm i -D @ucode-ts/eslint eslint typescript
```

Для проекта, содержащего только ucode, укажите в `eslint.config.ts`:

```ts
import config from '@ucode-ts/eslint'

export default config
```

В Node.js 24 выполните `pnpm exec eslint --flag unstable_native_nodejs_ts_config .`, чтобы нативно загрузить конфигурацию TypeScript.

Если в проекте есть инструменты Node.js, применяйте общую конфигурацию ко всему проекту, а правила совместимости — только к файлам, выполняемым в ucode. Установите `@aak-core/eslint` как прямую зависимость для разработки:

```ts
import base from '@aak-core/eslint'
import { compatibility } from '@ucode-ts/eslint'
import { defineConfig } from 'eslint/config'

export default defineConfig(base, {
  files: ['src/**/*.ts'], // Укажите шаблон, соответствующий всем исходникам ucode.
  extends: [compatibility],
})
```
