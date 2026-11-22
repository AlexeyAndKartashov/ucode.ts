/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixForInitScope } from './plugin-transform-ucode-fix-for-init-scope.ts'

describe('plugin-transform-ucode-fix-for-init-scope', () => {
  const plugins = [pluginTransformUcodeFixForInitScope]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it('should works correctly', async () => {
    await expect.soft(
      transform(`
for (let i = 0, j = 10, [k, { m }] = getPair(); i < 3; i++) {
  push(fns, () => i + j + k + m);
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0, j = 10, [k, {
    m
  }] = getPair(); i < 3; i++) {
  push(fns, ((i, j, k, m) => () => i + j + k + m)(i, j, k, m));
}"
      `)

    await expect.soft(
      transform(`
for (let key in obj) {
  push(fns, () => console.log(key));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let key in obj) {
  push(fns, (key => () => console.log(key))(key));
}"
      `)

    await expect.soft(
      transform(`
for (let [index, item] of items.entries()) {
  push(fns, () => console.log(index, item));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let [index, item] of items.entries()) {
  push(fns, ((index, item) => () => console.log(index, item))(index, item));
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  push(fns, () => {
    return function inner() {
      return () => console.log(i);
    };
  });
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) {
  push(fns, (i => () => {
    return function inner() {
      return () => console.log(i);
    };
  })(i));
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  push(handlers, {
    method() {
      console.log(this, i);
    },
    async asyncMethod() {
      return await fetch(i);
    },
    *genMethod() {
      yield i;
    },
    ['computed_' + i]() {
      console.log(i);
    },
    propFn: function () {
      console.log(i);
    },
    propArrow: () => console.log(i),
  });
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) {
  push(handlers, {
    method: (i => function () {
      console.log(this, i);
    })(i),
    asyncMethod: (i => async function () {
      return await fetch(i);
    })(i),
    genMethod: (i => function* () {
      yield i;
    })(i),
    ['computed_' + i]: (i => function () {
      console.log(i);
    })(i),
    propFn: (i => function () {
      console.log(i);
    })(i),
    propArrow: (i => () => console.log(i))(i)
  });
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 5; i++) {
  if (i === 2) i++;
  push(fns, () => {
    i += 10;
    return i;
  });
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 5; i++) {
  if (i === 2) i++;
  push(fns, (i => () => {
    i += 10;
    return i;
  })(i));
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0, j = 0; i < 3; i++) {
  push(fns, function (i) {
    console.log(i, j);
  });
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0, j = 0; i < 3; i++) {
  push(fns, (j => function (i) {
    console.log(i, j);
  })(j));
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) push(fns, () => i);
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) push(fns, (i => () => i)(i));"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    push(fns, () => console.log(i, j));
  }
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    push(fns, ((i, j) => () => console.log(i, j))(i, j));
  }
}"
      `)
  })

  it('should works correctly', async () => {
    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  console.log(i);
  push(fns, () => console.log('no ref'));
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) {
  console.log(i);
  push(fns, () => console.log('no ref'));
}"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {}
const afterLoop = () => console.log(i);
        `),
    ).resolves.toMatchInlineSnapshot(`
"for (let i = 0; i < 3; i++) {}
const afterLoop = () => console.log(i);"
      `)
  })
})
