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
for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 100);
  setTimeout(function () {
    console.log(i);
  }, 100);
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 3; i++) {
          setTimeout((i => () => console.log(i))(i), 100);
          setTimeout((i => function () {
            console.log(i);
          })(i), 100);
        }"
      `)

    await expect.soft(
      transform(`
for (let i = 0, j = 10, [k, { m }] = getPair(); i < 3; i++) {
  fns.push(() => i + j + k + m);
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0, j = 10, [k, {
            m
          }] = getPair(); i < 3; i++) {
          fns.push(((i, j, k, m) => () => i + j + k + m)(i, j, k, m));
        }"
      `)

    await expect.soft(
      transform(`
for (let key in obj) {
  fns.push(() => console.log(key));
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let key in obj) {
          fns.push((key => () => console.log(key))(key));
        }"
      `)

    await expect.soft(
      transform(`
for (let [index, item] of items.entries()) {
  fns.push(() => console.log(index, item));
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let [index, item] of items.entries()) {
          fns.push(((index, item) => () => console.log(index, item))(index, item));
        }"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  fns.push(() => {
    return function inner() {
      return () => console.log(i);
    };
  });
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 3; i++) {
          fns.push((i => () => {
            return function inner() {
              return () => console.log(i);
            };
          })(i));
        }"
      `)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  handlers.push({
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
          handlers.push({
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
  fns.push(() => {
    i += 10;
    return i;
  });
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 5; i++) {
          if (i === 2) i++;
          fns.push((i => () => {
            i += 10;
            return i;
          })(i));
        }"
      `)

    await expect.soft(
      transform(`
for (let i = 0, j = 0; i < 3; i++) {
  fns.push(function (i) {
    console.log(i, j);
  });
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0, j = 0; i < 3; i++) {
          fns.push((j => function (i) {
            console.log(i, j);
          })(j));
        }"
      `)

    await expect
      .soft(
        transform(`
for (let i = 0; i < 3; i++) fns.push(() => i);
        `),
      )
      .resolves.toMatchInlineSnapshot(`"for (let i = 0; i < 3; i++) fns.push((i => () => i)(i));"`)

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  for (let j = 0; j < 3; j++) {
    fns.push(() => console.log(i, j));
  }
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 3; i++) {
          for (let j = 0; j < 3; j++) {
            fns.push((i => () => console.log(i, j))(i));
          }
        }"
      `)
  })

  it('should works correctly', async () => {
    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  console.log(i);
  fns.push(() => console.log('no ref'));
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 3; i++) {
          console.log(i);
          fns.push(() => console.log('no ref'));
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

    await expect.soft(
      transform(`
for (let i = 0; i < 3; i++) {
  function hoisted() {
    return i;
  }
  const objWithAccessor = {
    get value() {
      return i;
    },
  }
}
        `),
    ).resolves.toMatchInlineSnapshot(`
        "for (let i = 0; i < 3; i++) {
          function hoisted() {
            return i;
          }
          const objWithAccessor = {
            get value() {
              return i;
            }
          };
        }"
      `)
  })
})
