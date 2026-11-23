[English](https://github.com/alexeyandkartashov/ucode-ts/blob/master/packages/@aak-core/prettier/README.md) | **Russian**

# @aak-core/prettier

Общая конфигурация Prettier для рабочей области ucode-ts. Экспортирует конфигурацию по умолчанию: одинарные кавычки, отсутствие точек с запятой, форматирование shell-кода и сортировка импортов.

```sh
npm i -D @aak-core/prettier prettier
```

Используйте её в файле конфигурации Prettier:

```ts
export { default } from '@aak-core/prettier'
```

Пакет предоставляет конфигурацию и связанные с ней типы параметров, но не запускает Prettier за вас. Настроенные плагины входят в пакет, а Prettier является peer-зависимостью и должен быть установлен в вашем проекте.
