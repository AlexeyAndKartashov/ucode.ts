/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixNumbersOperations } from './plugin-transform-ucode-fix-numbers-ops.ts'

describe('plugin-transform-ucode-fix-numbers-ops', () => {
  const plugins = [pluginTransformUcodeFixNumbersOperations]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  describe('Equality comparisions fixes', () => {
    it('should convert loose equality comparision to strict for integer operands', async () => {
      await expect.soft(transform('1 == 2')).resolves.toBe(`1 === 2;`)
      await expect.soft(transform('1 != 2')).resolves.toBe(`1 !== 2;`)
      await expect.soft(transform('1 == 2.0')).resolves.toBe(`1 == 2.0;`)
      await expect.soft(transform(`int('1') == 2;`)).resolves.toBe(`int('1') === 2;`)
      await expect.soft(transform(`global.int('1') != 2`)).resolves.toBe(`global.int('1') !== 2;`)
      await expect.soft(transform(`index('1') == 2`)).resolves.toBe(`index('1') === 2;`)
      await expect.soft(transform(`global.index('1') != 2`)).resolves.toBe(`global.index('1') !== 2;`)
      await expect.soft(transform(`global.prop = 123; global.prop == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        global.prop === 321;"
      `)
      await expect.soft(transform(`global.prop = 123; prop == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        prop === 321;"
      `)
      await expect.soft(transform(`prop == 321`)).resolves.toMatchInlineSnapshot(`"prop == 321;"`)
      await expect.soft(transform(`const prop = 321; prop == 321`)).resolves.toMatchInlineSnapshot(`
        "const prop = 321;
        prop === 321;"
      `)
      await expect.soft(transform(`let prop = 321; prop == 321`)).resolves.toMatchInlineSnapshot(`
        "let prop = 321;
        prop === 321;"
      `)
      await expect.soft(transform(`let prop = 321; prop++; prop == 321`)).resolves.toMatchInlineSnapshot(`
        "let prop = 321;
        prop++;
        prop === 321;"
      `)
      await expect.soft(transform(`global.prop = 1.23; global.prop == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 1.23;
        global.prop == 321;"
      `)
      await expect.soft(transform(`global.prop = 1.23; prop == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 1.23;
        prop == 321;"
      `)
      await expect.soft(transform(`prop == 321`)).resolves.toMatchInlineSnapshot(`"prop == 321;"`)

      await expect.soft(transform(`global.prop = 123; global.prop2 = global.prop; global.prop2 == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        global.prop2 = global.prop;
        global.prop2 === 321;"
      `)
      await expect.soft(transform(`global.prop = 123; global.prop2 = global['prop']; global.prop2 == 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        global.prop2 = global['prop'];
        global.prop2 === 321;"
      `)
      await expect.soft(transform(`global['prop'] = 123; global.prop2 = global.prop; global.prop2 == 321`)).resolves.toMatchInlineSnapshot(`
        "global['prop'] = 123;
        global.prop2 = global.prop;
        global.prop2 === 321;"
      `)
    })

    it(`should don't touch equality comparision`, async () => {
      await expect.soft(transform('1 === 2')).resolves.toBe(`1 === 2;`)
      await expect.soft(transform('1 !== 2')).resolves.toBe(`1 !== 2;`)
      await expect.soft(transform('1 == 2.0')).resolves.toBe(`1 == 2.0;`)
      await expect.soft(transform(`int('1') === 2;`)).resolves.toBe(`int('1') === 2;`)
      await expect.soft(transform(`global.int('1') !== 2`)).resolves.toBe(`global.int('1') !== 2;`)
      await expect.soft(transform(`index('1') === 2`)).resolves.toBe(`index('1') === 2;`)
      await expect.soft(transform(`global.index('1') !== 2`)).resolves.toBe(`global.index('1') !== 2;`)
      await expect.soft(transform(`chr('1') == ''`)).resolves.toBe(`chr('1') == '';`)
      await expect.soft(transform(`chr('1') === ''`)).resolves.toBe(`chr('1') === '';`)
      await expect.soft(transform(`chr('1') == 123`)).resolves.toBe(`chr('1') == 123;`)
      await expect.soft(transform(`chr('1') === 123`)).resolves.toBe(`chr('1') === 123;`)
      await expect.soft(transform(`global.chr('1') != ''`)).resolves.toBe(`global.chr('1') != '';`)
      await expect.soft(transform(`global.chr('1') !== ''`)).resolves.toBe(`global.chr('1') !== '';`)
      await expect.soft(transform(`global.chr('1') != 123`)).resolves.toBe(`global.chr('1') != 123;`)
      await expect.soft(transform(`global.chr('1') !== 123`)).resolves.toBe(`global.chr('1') !== 123;`)
    })

    it('should convert strict equality comparision to loose equality or helper function calling', async () => {
      await expect.soft(transform(`global.prop = 123; global.prop === 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        global.prop === 321;"
      `)
      await expect.soft(transform(`global.prop = 123; prop === 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 123;
        prop === 321;"
      `)
      await expect.soft(transform(`prop === 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        _looseEqIfNums(true, prop, 321, type(prop), type(321));"
      `)
      await expect.soft(transform(`global.prop = 1.23; global.prop === 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 1.23;
        global.prop == 321;"
      `)
      await expect.soft(transform(`global.prop = 1.23; prop === 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 1.23;
        prop == 321;"
      `)
      await expect.soft(transform(`global.prop === 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        _looseEqIfNums(true, global.prop, 321, null, type(321));"
      `)

      await expect.soft(transform(`global.prop = 1.23; global.prop2 = global.prop; global.prop2 === 321`)).resolves.toMatchInlineSnapshot(`
        "global.prop = 1.23;
        global.prop2 = global.prop;
        global.prop2 == 321;"
      `)
      await expect.soft(transform(`global.prop = 1.23; global.prop2 = global['prop']; global.prop2 === 321`)).resolves
        .toMatchInlineSnapshot(`
          "global.prop = 1.23;
          global.prop2 = global['prop'];
          global.prop2 == 321;"
        `)
      await expect.soft(transform(`global['prop'] = 1.23; global.prop2 = global.prop; global.prop2 === 321`)).resolves
        .toMatchInlineSnapshot(`
          "global['prop'] = 1.23;
          global.prop2 = global.prop;
          global.prop2 == 321;"
        `)

      await expect.soft(transform(`json('321') === 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        _looseEqIfNums(true, json('321'), 321, null, type(321));"
      `)

      await expect.soft(transform(`let prop1 = prop2; let prop2 = prop1; prop1 === prop2;`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        let prop1 = prop2;
        let prop2 = prop1;
        _looseEqIfNums(true, prop1, prop2, type(prop1), type(prop2));"
      `)
    })

    it(`should works correctly with recursive variables`, async () => {
      await expect.soft(transform(`global.prop = global.prop2; global.prop2 = global.prop; global.prop == 321`)).resolves
        .toMatchInlineSnapshot(`
          "global.prop = global.prop2;
          global.prop2 = global.prop;
          global.prop == 321;"
        `)
      await expect.soft(transform(`let prop = global.prop2; global.prop2 = prop; prop2 == 321`)).resolves.toMatchInlineSnapshot(`
        "let prop = global.prop2;
        global.prop2 = prop;
        prop2 == 321;"
      `)

      await expect.soft(transform(`global.prop = global.prop2; global.prop2 = global.prop; prop === 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        global.prop = global.prop2;
        global.prop2 = global.prop;
        _looseEqIfNums(true, prop, 321, type(prop), type(321));"
      `)
      await expect.soft(transform(`let prop = global.prop2; global.prop2 = prop; global.prop2 === 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        let prop = global.prop2;
        global.prop2 = prop;
        _looseEqIfNums(true, global.prop2, 321, null, type(321));"
      `)

      await expect.soft(transform(`global.prop = global.prop2; global.prop2 = global.prop; global.prop !== 321`)).resolves
        .toMatchInlineSnapshot(`
          "function _looseEqIfNums(eq, l, r, tl, tr) {
            const tL = tl ?? type(l);
            const tR = tr ?? type(r);
            /* js2uc-ignore */
            if (tL === tR) return eq ? l === r : l !== r;
            /* js2uc-ignore */
            if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
            /* js2uc-ignore */
            return eq ? l === r : l !== r;
          }
          global.prop = global.prop2;
          global.prop2 = global.prop;
          _looseEqIfNums(false, global.prop, 321, null, type(321));"
        `)
      await expect.soft(transform(`let prop = global.prop2; global.prop2 = prop; prop2 !== 321`)).resolves.toMatchInlineSnapshot(`
        "function _looseEqIfNums(eq, l, r, tl, tr) {
          const tL = tl ?? type(l);
          const tR = tr ?? type(r);
          /* js2uc-ignore */
          if (tL === tR) return eq ? l === r : l !== r;
          /* js2uc-ignore */
          if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
          /* js2uc-ignore */
          return eq ? l === r : l !== r;
        }
        let prop = global.prop2;
        global.prop2 = prop;
        _looseEqIfNums(false, prop2, 321, type(prop2), type(321));"
      `)
    })

    it(`should works correctly with overlapping variable names`, async () => {
      await expect.soft(
        transform(
          `
          function test() {
            const _looseEqIfNums = '123'

            function test2() {
              const _looseEqIfNums = '321'
              const _looseEqIfNums2 = 123
              return json(_looseEqIfNums) === _looseEqIfNums2
            }

            return json(_looseEqIfNums) === 321
          }
          `.trim(),
        ),
      ).resolves.toMatchInlineSnapshot(`
          "function _looseEqIfNums3(eq, l, r, tl, tr) {
            const tL = tl ?? type(l);
            const tR = tr ?? type(r);
            /* js2uc-ignore */
            if (tL === tR) return eq ? l === r : l !== r;
            /* js2uc-ignore */
            if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
            /* js2uc-ignore */
            return eq ? l === r : l !== r;
          }
          function test() {
            const _looseEqIfNums = '123';
            function test2() {
              const _looseEqIfNums = '321';
              const _looseEqIfNums2 = 123;
              return _looseEqIfNums3(true, json(_looseEqIfNums), _looseEqIfNums2, null, type(_looseEqIfNums2));
            }
            return _looseEqIfNums3(true, json(_looseEqIfNums), 321, null, type(321));
          }"
        `)
    })
  })

  describe('`/` and `%` fixes', () => {
    it('should transform divide BinaryExpression to helper function call with cast first operand to `double`', async () => {
      await expect.soft(transform(`5 / 5`)).resolves.toMatchInlineSnapshot(`
        "function _d2iIfPsbl(x) {
          return x % 1 == 0 ? int(x) : x;
        }
        _d2iIfPsbl((5 + 0.0) / 5);"
      `)
      await expect.soft(transform(`5 / 5.5`)).resolves.toMatchInlineSnapshot(`
        "function _d2iIfPsbl(x) {
          return x % 1 == 0 ? int(x) : x;
        }
        _d2iIfPsbl(5 / 5.5);"
      `)
    })

    it('should transform remainder BinaryExpression to helper function call', async () => {
      await expect.soft(transform(`5 % 5`)).resolves.toBe('5 % 5;')
      await expect.soft(transform(`5 % 5.5`)).resolves.toMatchInlineSnapshot(`
        "function _d2iIfPsbl(x) {
          return x % 1 == 0 ? int(x) : x;
        }
        _d2iIfPsbl(5 % 5.5);"
      `)
    })
  })

  it(`combine`, async () => {
    await expect.soft(transform(`5 / 5 === 0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 0;"
    `)
    await expect.soft(transform(`5 / 5 === 0.0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 0.0;"
    `)
    await expect.soft(transform(`5 / 5 == 0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 0;"
    `)
    await expect.soft(transform(`5 / 5 == 0.0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 0.0;"
    `)
    await expect.soft(transform(`5 / 5 === 1.5`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 1.5;"
    `)
    await expect.soft(transform(`5 / 5 == 1.5`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((5 + 0.0) / 5) == 1.5;"
    `)

    await expect.soft(transform(`5 % 5 === 0`)).resolves.toBe('5 % 5 === 0;')
    await expect.soft(transform(`5 % 5.5 === 0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 0;"
    `)
    await expect.soft(transform(`5 % 5 === 0.0`)).resolves.toBe('5 % 5 == 0.0;')
    await expect.soft(transform(`5 % 5.5 === 0.0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 0.0;"
    `)
    await expect.soft(transform(`5 % 5 == 0`)).resolves.toBe('5 % 5 === 0;')
    await expect.soft(transform(`5 % 5.5 == 0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 0;"
    `)
    await expect.soft(transform(`5 % 5 == 0.0`)).resolves.toBe('5 % 5 == 0.0;')
    await expect.soft(transform(`5 % 5.5 == 0.0`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 0.0;"
    `)
    await expect.soft(transform(`5 % 5 == 1.5`)).resolves.toBe('5 % 5 == 1.5;')
    await expect.soft(transform(`5 % 5.5 == 1.5`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 1.5;"
    `)
    await expect.soft(transform(`5 % 5 === 1.5`)).resolves.toBe('5 % 5 == 1.5;')
    await expect.soft(transform(`5 % 5.5 === 1.5`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl(5 % 5.5) == 1.5;"
    `)

    await expect.soft(transform(`5 / 5 === unknownVar`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(true, _d2iIfPsbl((5 + 0.0) / 5), unknownVar, null, type(unknownVar));"
    `)
    await expect.soft(transform(`5 / 5.5 !== global.unknownProp`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(false, _d2iIfPsbl(5 / 5.5), global.unknownProp);"
    `)
    await expect.soft(transform(`5 % 5 === someCustomFunction()`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      _looseEqIfNums(true, 5 % 5, someCustomFunction());"
    `)
    await expect.soft(transform(`5 % 5.5 === someCustomFunction()`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(true, _d2iIfPsbl(5 % 5.5), someCustomFunction());"
    `)

    await expect.soft(transform(`(1 / 2) === (5 % 5 === someCustomFunction())`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((1 + 0.0) / 2) === _looseEqIfNums(true, 5 % 5, someCustomFunction());"
    `)
    await expect.soft(transform(`(1 / 2) === (5 % 5.5 === someCustomFunction())`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _d2iIfPsbl((1 + 0.0) / 2) === _looseEqIfNums(true, _d2iIfPsbl(5 % 5.5), someCustomFunction());"
    `)

    await expect.soft(transform(`(1 / (5 % 5 === someCustomFunction() ? 3 : aVar)) !== bVar`)).resolves.toMatchInlineSnapshot(`
      "function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      _looseEqIfNums(false, _d2iIfPsbl((1 + 0.0) / (_looseEqIfNums(true, 5 % 5, someCustomFunction()) ? 3 : aVar)), bVar, null, type(bVar));"
    `)
    await expect.soft(transform(`(1.5 / (5 % 5.5 === someCustomFunction() ? 3 : aVar)) !== bVar`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(false, _d2iIfPsbl(1.5 / (_looseEqIfNums(true, _d2iIfPsbl(5 % 5.5), someCustomFunction()) ? 3 : aVar)), bVar, null, type(bVar));"
    `)

    await expect.soft(transform(`(1 / (5 / 5) ? 3 : aVar) !== bVar`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(false, _d2iIfPsbl((1 + 0.0) / _d2iIfPsbl((5 + 0.0) / 5)) ? 3 : aVar, bVar, null, type(bVar));"
    `)

    await expect.soft(transform(`(1 / (5 / 5.5) === someCustomFunction() ? 3 : aVar) !== bVar`)).resolves.toMatchInlineSnapshot(`
      "function _looseEqIfNums(eq, l, r, tl, tr) {
        const tL = tl ?? type(l);
        const tR = tr ?? type(r);
        /* js2uc-ignore */
        if (tL === tR) return eq ? l === r : l !== r;
        /* js2uc-ignore */
        if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) return eq ? l == r : l != r;
        /* js2uc-ignore */
        return eq ? l === r : l !== r;
      }
      function _d2iIfPsbl(x) {
        return x % 1 == 0 ? int(x) : x;
      }
      _looseEqIfNums(false, _looseEqIfNums(true, _d2iIfPsbl((1 + 0.0) / _d2iIfPsbl(5 / 5.5)), someCustomFunction()) ? 3 : aVar, bVar, null, type(bVar));"
    `)
  })
})
