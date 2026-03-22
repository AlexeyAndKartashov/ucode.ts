/// <reference path="./babel.plugins.d.ts" />

import { describe, expect, it } from 'vitest'
import { babelTransform } from './babel/__helpers__/babelTransform.ts'
import pluginTransformDestructing from '@babel/plugin-transform-destructuring'
import pluginTransformParameters from '@babel/plugin-transform-parameters'
import { pluginTransformUcodeFixVarLetConst } from './babel/plugin-transform-ucode-fix-var-let-const.ts'

// todo tests for all plugins set

describe('babel transforms', () => {
  describe('without plugins', () => {
    it('should not throwing error on "return" outside function', async () => {
      await expect.soft(babelTransform('return {}')).resolves.toBe(`return {};`)
    })

    it('should remove trailing comma in arrays, objects and function args', async () => {
      await expect
        .soft(
          babelTransform(`return [
        123,
        321,
      ]`),
        )
        .resolves.toBe(`return [123, 321];`)

      await expect.soft(
        babelTransform(`return {
        a: 1,
        b: 2,
      }`),
      ).resolves.toBe(`return {
  a: 1,
  b: 2
};`)
      await expect.soft(babelTransform(`function fn(a, b,) {}`)).resolves.toBe(`function fn(a, b) {}`)

      await expect.soft(babelTransform(`const fn = (a, b,) => {}`)).resolves.toBe(`const fn = (a, b) => {};`)
    })

    describe('semicolons', () => {
      const scRE = /;$/

      it.each([
        `const a = 123`,
        `const fn = () => {}`,
        `return varName`,
        `return {}`,
        `print()`,
        `export const a = 123`,
        `export const a = () => 123`,
      ])('should add semicolons to `%s`', async (code) => {
        await expect.soft(babelTransform(code)).resolves.toMatch(scRE)
      })

      it.each([
        `function fn () {}`,
        `export function fn() {}`, // dont work in ucode runtime without semicolon after `export function`
      ])('should not add semicolons to `%s`', async (code) => {
        await expect.soft(babelTransform(code)).resolves.not.toMatch(scRE)
      })
    })

    describe('destructing', () => {
      it('should transform with arrays', async () => {
        const plugins = [pluginTransformDestructing]

        await expect.soft(babelTransform(`const [a, b] = [123, 321]`, { plugins })).resolves.toMatchInlineSnapshot(`
          "const a = 123,
            b = 321;"
        `)

        await expect.soft(
          babelTransform(
            `
          const arr = [123, 321]
          const [a, b] = arr
        `,
            { plugins },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "const arr = [123, 321];
          const a = arr[0],
            b = arr[1];"
        `)
        ;[].slice()

        await expect.soft(
          babelTransform(
            `
          [a, b] = f();
        `,
            { plugins },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "var _f = f();
          a = _f[0];
          b = _f[1];
          _f;"
        `)

        await expect.soft(
          babelTransform(
            `
          let [a, b, ...rest] = arr;
        `,
            { plugins },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "let _arr = arr,
            a = _arr[0],
            b = _arr[1],
            rest = slice(_arr, 2);"
        `)

        await expect.soft(
          babelTransform(
            `
          let { x, y, ...rest } = obj;
        `,
            { plugins },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "function _objectWithoutPropertiesLoose(source, excluded) { if (source == null) return {}; const target = {}; for (let key in source) { if (index(excluded, key) !== -1) { continue; } target[key] = source[key]; } return target; }
          let _obj = obj,
            x = _obj.x,
            y = _obj.y,
            rest = _objectWithoutPropertiesLoose(_obj, ['x', 'y']);"
        `)
      })

      it('parameters', async () => {
        await expect.soft(
          babelTransform(
            `
          const arr = [['one', 'two', { three: 'four' }, 'five']]
          forEach(arr, ([one, two, { three }, ...rest]) => print({ one, two, three }, rest))
        `,
            {
              plugins: [pluginTransformParameters],
            },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "const arr = [['one', 'two', {
            three: 'four'
          }, 'five']];
          forEach(arr, _ref => {
            let [one, two, {
              three
            }, ...rest] = _ref;
            return print({
              one,
              two,
              three
            }, rest);
          });"
        `)

        await expect.soft(
          babelTransform(
            `
          const arr = [['one', 'two', { three: 'four' }, 'five']]
          forEach(arr, ([one, two, { three }, ...rest]) => print({ one, two, three }, rest, '\\n'))
        `,
            {
              plugins: [pluginTransformParameters, pluginTransformDestructing, pluginTransformUcodeFixVarLetConst],
            },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "const arr = [['one', 'two', {
            three: 'four'
          }, 'five']];
          forEach(arr, _ref => {
            const one = _ref[0],
              two = _ref[1],
              three = _ref[2].three,
              rest = slice(_ref, 3);
            return print({
              one,
              two,
              three
            }, rest, '\\n');
          });"
        `)
      })

      it('functions arguments rest/spread', async () => {
        await expect.soft(
          babelTransform(
            `
          export function flow(...funcs) {
            return function (...args) {
              if (length(funcs) < 2) return null

              let result = call(funcs[0], null, null, ...args)

              for (let i = 1, len = length(funcs); i < len; i++) {
                result = call(funcs[i], null, null, result)
              }

              return result
            }
          }
        `,
            {
              plugins: [pluginTransformParameters],
            },
          ),
        ).resolves.toMatchInlineSnapshot(`
          "export function flow(...funcs) {
            return function (...args) {
              if (length(funcs) < 2) return null;
              let result = call(funcs[0], null, null, ...args);
              for (let i = 1, len = length(funcs); i < len; i++) {
                result = call(funcs[i], null, null, result);
              }
              return result;
            };
          }"
        `)
      })
    })
  })
})
