### Eslint:

#### [no-restricted-syntax](https://eslint.org/docs/latest/rules/no-restricted-syntax)

`var`, `typeof`, `undefined`, `instanceof`, `get`/`set`, `class`, `arguments`, `FunctionExpression`?

https://astexplorer.net/
https://explorer.eslint.org/

```js
const qwe = 123
if (typeof qwe === 'string') {
}

const o = {
  prop1: 123,
  get prop() {},
  set prop(prop) {},
}
```

#### [no-restricted-properties](https://eslint.org/docs/latest/rules/no-restricted-properties)

`__defineGetter__`, `__defineSetter__`

#### [no-restricted-globals](https://eslint.org/docs/latest/rules/no-restricted-globals)

`globalThis.`
`self.`

#### unsupported

- loop labels

- assign named function to variable - `let fn = function fn() {}`

- set property to function/closure - `function fn() {}; fn.prop = null;`
