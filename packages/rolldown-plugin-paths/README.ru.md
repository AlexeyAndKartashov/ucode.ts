[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/rolldown-plugin-paths/README.md) | **Russian**

# rolldown-plugin-paths

Плагин для [Rolldown](https://rolldown.rs/), который заменяет идентификаторы модулей в выходном коде сборки. Используйте его, когда зависимость опубликована под одним именем, а во время выполнения её нужно импортировать под другим, например `node:fs` → `fs`.

```sh
npm i -D rolldown-plugin-paths rolldown
```

`rolldown` — необязательная peer-зависимость; установите ту версию, которая уже используется в вашем проекте.

```ts
import { defineConfig } from 'rolldown'
import { paths } from 'rolldown-plugin-paths'

export default defineConfig({
  input: 'src/index.ts',
  plugins: [paths({ 'node:fs': 'fs', '@scope/lib': 'lib' })],
})
```

При такой конфигурации исходный `import { readFile } from 'node:fs'` остаётся без изменений, а в выходном коде становится `import { readFile } from 'fs'`.

## API

### `paths(replacements)`

Возвращает плагин Rolldown. `replacements` сопоставляет идентификатор модуля в исходниках с идентификатором, который попадёт в выходной код.

```ts
function paths(replacements: Record<string, string>): Plugin
```

Плагин помечает каждый указанный модуль как внешний, используя временный идентификатор с префиксом `\0`, а затем заменяет этот идентификатор на заданное значение через хук `outputOptions.paths`. Неуказанные модули не изменяются. Если строка-замена пуста, сохраняется исходный идентификатор.

Плагин также объединяет замены с уже заданным параметром `output.paths`: для модулей из `replacements` приоритет имеют переданные здесь значения, а для остальных вызывается ранее настроенная функция или используется существующий объект.
