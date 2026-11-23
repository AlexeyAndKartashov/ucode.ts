[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-js2uc/README.md) | **Russian**

# rolldown-plugin-js2uc

Этот пакет входит в экосистему [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme). Краткое руководство приведено в разделе [«Быстрый старт»](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start).

Плагин Rolldown, который преобразует выходной код бандла JavaScript/TypeScript в исходный код, совместимый с ucode. Он работает во время сборки в Node.js и не предоставляет интерпретатор JavaScript для рантайма ucode.

```sh
npm i -D rolldown-plugin-js2uc rolldown
```

```ts
import { defineConfig } from 'rolldown'
import { js2uc } from 'rolldown-plugin-js2uc'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [js2uc()],
})
```

Плагин передаёт преобразование JavaScript в ucode пакету [`@ucode-ts/js2uc`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/%40ucode-ts/js2uc/README.ru.md). Подробности о поддерживаемом синтаксисе и преобразованиях для ucode см. в его [README](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/%40ucode-ts/js2uc/README.ru.md).

## Параметры

`js2uc(options?)` принимает экспортируемый тип `Js2UcOptions`. Он основан на параметрах `@ucode-ts/js2uc`, но без `filename`, `sourceMaps` и `inputSourceMap`: плагин сам управляет именами бандлов и картами исходного кода.

| Параметр                             | Значение по умолчанию               | Назначение                                                                                                                                           |
| ------------------------------------ | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `useStrict`                          | `true`                              | Добавляет строгий режим в код, совместимый с ucode.                                                                                                  |
| `stripSourceScriptExtensions`        | `true`                              | Удаляет поддерживаемые расширения JavaScript/TypeScript из путей модулей; при включении также удаляет исходное расширение из имён созданных бандлов. |
| `importMemberNewReplacements`        | `{}` (плюс встроенные соответствия) | Сопоставляет импортированные конструкторы по модулю. По умолчанию `_new` и `create` из `uclient` и `struct` заменяются на `new`.                     |
| `inliningOnelinerFunctionsMaxLength` | `150`                               | Максимальная длина тела подходящей короткой функции (в символах), при которой она встраивается в место вызова.                                       |
| `optimization`                       | включены обе оптимизации            | `false` отключает обе оптимизации; объект позволяет независимо настроить `inliningOnelinerFunctions` и `reduceFunctionsCalling`.                     |
| `prePlugins`                         | `[]`                                | Плагины Babel, выполняемые перед стандартными преобразованиями js2uc.                                                                                |
| `postPlugins`                        | `[]`                                | Плагины Babel, выполняемые после стандартных преобразований js2uc.                                                                                   |

Допускаются и другие параметры преобразования Babel, кроме перечисленных выше параметров, которыми управляет сам плагин. Пользовательские плагины Babel передавайте через `prePlugins` или `postPlugins`.

В обычных сборках не рекомендуется отключать встраивание функций. ucode не поднимает объявления, а исправление `pluginTransformUcodeFixUsageBeforeDeclaration`, используемое `@ucode-ts/js2uc`, не может безопасно переместить каждое объявление функции, оказавшееся в бандле после места использования. Встраивание устраняет многие такие вызовы до запуска исправления и тем самым предотвращает значительную часть возможных ошибок времени выполнения из-за порядка объявлений. Поведение и ограничения описаны в разделе о [порядке объявлений](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/%40ucode-ts/js2uc/README.ru.md#declaration-order).

Если нужно отключить одну из оптимизаций, предпочтительно отключить сокращение повторных вызовов, оставив встраивание включённым:

```ts
js2uc({
  optimization: {
    inliningOnelinerFunctions: true,
    reduceFunctionsCalling: false,
  },
})
```

## Почему преобразование выполняется в `generateBundle`

Плагин должен преобразовать **окончательный** результат Rolldown, поэтому запускает js2uc в хуке `generateBundle`, а не в `load` или `renderChunk`. В собственном конвейере вывода Rolldown вычисляет некоторые выражения и сворачивает константы; отключить это поведение нельзя. В частности, Rolldown может вычислять выражения уже после выполнения обоих хуков — `load` и `renderChunk`. Если преобразовать JavaScript в ucode раньше, Rolldown сможет изменить уже преобразованный код.

Это важно, потому что ucode различает целые (`int`) и числа с плавающей точкой (`double`), а в JavaScript есть только тип `Number`. Rolldown может свернуть выражения, например:

```js
0.1 - 0.1 // can become 0
5 +
  0.0 + // can become 5
  '0.0' // can become 0
```

Получившийся целочисленный литерал мог быть числом `double` в исходном выражении. В ucode это меняет тип значения во время выполнения и может повлиять на операции и сравнения, включая строгое равенство, а значит — изменить результат программы.

Чтобы защитить эти различия на этапе обработки бандла Rolldown, плагин использует `babel-plugin-transform-rolldown-prevent-evaluate-and-inlining-number-literal`. Этап `prevent` временно скрывает уязвимые десятичные литералы или деоптимизирует числовые выражения, чтобы Rolldown не свернул их в литерал с другим представлением (`int`/`double`). После преобразований Rolldown этап `rollback` восстанавливает исходные числовые выражения в `generateBundle`, после чего плагин запускает `@ucode-ts/js2uc` для окончательного кода.

## Прочие изменения бандла

- Сохраняет комментарии и использует скрытые карты исходного кода, если в Rolldown включены sourcemap.
- Удаляет пустой `export {};`, который Rolldown может добавить в точки входа формата ES. О работе модулей ucode см. раздел о [модулях ucode в `@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/%40ucode-ts/rolldown/README.ru.md#ucode-module-loading).
- Для вывода CommonJS удаляет созданные Rolldown обёртки `__toESM`, не нужные ucode.
- Применяет заданное удаление расширений исходных файлов к именам выходных файлов.
