[English](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@aak-core/types/README.md) | **Russian**

# @aak-core/types

Полная документация по вспомогательным типам приведена в [README `@ucode-ts/types`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/types/README.ru.md).

Переиспользуемые вспомогательные типы только для TypeScript. Корневая точка входа повторно экспортирует типы для работы с массивами и функциями, JSON, строками и объектами, предикатами типов, литеральными значениями, брендингом и проверками во время компиляции.

```sh
npm i -D @aak-core/types
```

```ts
import type { Json, Prettify } from '@aak-core/types'
import type { IsUnion } from '@aak-core/types/is'
```

Экспорты под путями соответствуют перечисленным категориям, например `/array`, `/json`, `/object`, `/string` и `/utils`. Пакет содержит только объявления типов и не поставляет исполняемый код.
