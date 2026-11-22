/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeFixUsageBeforeDeclaration } from './plugin-transform-ucode-fix-usage-before-declaration.ts'

describe('plugin-transform-ucode-fix-usage-before-declaration', () => {
  const plugins = [pluginTransformUcodeFixUsageBeforeDeclaration]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  describe('variable declarations', () => {
    it('should works correctly', async () => {
      await expect.soft(
        transform(`
function someFn() {
  print(someVar);
}
const someVar = 123;
someFn();
        `),
      ).resolves.toMatchInlineSnapshot(`
"let someVar;
function someFn() {
  print(someVar);
}
someVar = 123;
someFn();"
        `)

      await expect.soft(
        transform(`
function someFn() {
  function someFn2() {
    print(someVar);
  }
  const someVar = 123;
  someFn2();
}
someFn()
        `),
      ).resolves.toMatchInlineSnapshot(`
"function someFn() {
  let someVar;
  function someFn2() {
    print(someVar);
  }
  someVar = 123;
  someFn2();
}
someFn();"
        `)

      await expect.soft(
        transform(`
function someFn() {
  function someFn() {
    print(someVar2);
  }
  const someVar = 123, someVar2 = someVar;
  someFn();
}
someFn();
        `),
      ).resolves.toMatchInlineSnapshot(`
"function someFn() {
  let someVar2;
  function someFn() {
    print(someVar2);
  }
  const someVar = 123;
  someVar2 = someVar;
  someFn();
}
someFn();"
        `)

      await expect.soft(
        transform(`
function someFn() {
  function someFn() {
    print(someVar2);
  }
  const someVar = 123, someVar2 = someVar, someVar3 = someVar2;
  someFn();
}
someFn();
        `),
      ).resolves.toMatchInlineSnapshot(`
"function someFn() {
  let someVar2;
  function someFn() {
    print(someVar2);
  }
  const someVar = 123;
  someVar2 = someVar;
  const someVar3 = someVar2;
  someFn();
}
someFn();"
        `)

      await expect.soft(
        transform(`
function someFn() {
  function someFn() {
    print(someVar2);
    print(someVar3);
  }
  const someVar = 123, someVar2 = someVar, someVar3 = someVar2;
  someFn();
}
someFn();
        `),
      ).resolves.toMatchInlineSnapshot(`
"function someFn() {
  let someVar3;
  let someVar2;
  function someFn() {
    print(someVar2);
    print(someVar3);
  }
  const someVar = 123;
  someVar2 = someVar;
  someVar3 = someVar2;
  someFn();
}
someFn();"
        `)

      await expect.soft(
        transform(`
function someFn() {
  function someFn() {
    print(someVar2);
    print(someVar3);
  }
  const someVar = 123, someVar2 = someVar, someVar3 = someVar2, someVar4 = 321;
  someFn();
}
someFn();
        `),
      ).resolves.toMatchInlineSnapshot(`
"function someFn() {
  let someVar3;
  let someVar2;
  function someFn() {
    print(someVar2);
    print(someVar3);
  }
  const someVar = 123;
  someVar2 = someVar;
  someVar3 = someVar2;
  const someVar4 = 321;
  someFn();
}
someFn();"
        `)
    })
  })

  describe('function declarations', () => {
    it('should works correctly', async () => {
      await expect.soft(
        transform(`
hoistedFn()
function hoistedFn() {
  const someVar = 321
  return someVar
}

function fn() {
  hoistedFn()
  function hoistedFn() {
    const someVar = 321
    return someVar
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"function hoistedFn() {
  const someVar = 321;
  return someVar;
}
hoistedFn();
function fn() {
  function hoistedFn() {
    const someVar = 321;
    return someVar;
  }
  hoistedFn();
}"
        `)

      await expect.soft(
        transform(`
const anotherVar = 321
hoistedFn()
function hoistedFn() {
  const someVar = 321
  return someVar + anotherVar
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"let anotherVar;
anotherVar = 321;
function hoistedFn() {
  const someVar = 321;
  return someVar + anotherVar;
}
hoistedFn();"
        `)

      await expect.soft(
        transform(`
const anotherVar = 321
function fn() {
  hoistedFn()
  function hoistedFn() {
    const someVar = 321
    return someVar + anotherVar
  }
}

function otherFn() {
  const anotherVar = 321
  function fn() {
    hoistedFn()
    function hoistedFn() {
      const someVar = 321
      return someVar + anotherVar
    }
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"let anotherVar;
anotherVar = 321;
function fn() {
  function hoistedFn() {
    const someVar = 321;
    return someVar + anotherVar;
  }
  hoistedFn();
}
function otherFn() {
  let anotherVar;
  anotherVar = 321;
  function fn() {
    function hoistedFn() {
      const someVar = 321;
      return someVar + anotherVar;
    }
    hoistedFn();
  }
}"
        `)

      await expect.soft(
        transform(`
function anotherFn() {
  hoistedFn()
}

function hoistedFn() {
  const someVar = 321
  return someVar
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"function hoistedFn() {
  const someVar = 321;
  return someVar;
}
function anotherFn() {
  hoistedFn();
}"
        `)

      await expect.soft(
        transform(`
const someTopVar = 123
function anotherFn() {
  hoistedFn()
}

function hoistedFn() {
  const someVar = 321
  return someVar + someTopVar
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"let someTopVar;
someTopVar = 123;
function hoistedFn() {
  const someVar = 321;
  return someVar + someTopVar;
}
function anotherFn() {
  hoistedFn();
}"
        `)

      await expect.soft(
        transform(`
const someTopVar = 123
function fn() {
  function anotherFn() {
    hoistedFn()
  }

  function hoistedFn() {
    const someVar = 321
    return someVar + someTopVar
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"let someTopVar;
someTopVar = 123;
function fn() {
  function hoistedFn() {
    const someVar = 321;
    return someVar + someTopVar;
  }
  function anotherFn() {
    hoistedFn();
  }
}"
        `)

      await expect.soft(
        transform(`
const someTopVar = 123
if (true) {
  function anotherFn() {
    hoistedFn()
  }

  function hoistedFn() {
    const someVar = 321
    return someVar + someTopVar
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"let someTopVar;
someTopVar = 123;
if (true) {
  function hoistedFn() {
    const someVar = 321;
    return someVar + someTopVar;
  }
  function anotherFn() {
    hoistedFn();
  }
}"
      `)
    })

    // describe(`should unsafe hoisting functions`, async () => {
    //   let consoleSpy: Mock

    //   beforeEach(() => {
    //     consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    //   })

    //   afterEach(() => {
    //     consoleSpy.mockRestore()
    //   })

    //   it(`should unsafe hoisting functions`, async () => {
    //     await expect.soft(
    //       transform(`
    //   function fn() {
    //     hoistedFn()
    //     const anotherVar = 321
    //     function hoistedFn() {
    //       const someVar = 321
    //       return someVar + anotherVar
    //     }
    //   }
    //           `),
    //     ).resolves.toMatchInlineSnapshot(`
    //   "function fn() {
    //     let hoistedFn;
    //     hoistedFn();
    //     const anotherVar = 321;
    //     hoistedFn = function () {
    //       const someVar = 321;
    //       return someVar + anotherVar;
    //     };
    //   }"
    //           `)
    //     expect(consoleSpy).toHaveBeenCalled()
    //     consoleSpy.mockClear()

    //     await expect.soft(
    //       transform(`
    // hoistedFn()
    // const anotherVar = 321
    // function hoistedFn() {
    //   const someVar = 321
    //   return someVar + anotherVar
    // }
    //         `),
    //     ).resolves.toMatchInlineSnapshot(`
    //           "let hoistedFn;
    //           hoistedFn();
    //           const anotherVar = 321;
    //           hoistedFn = function () {
    //             const someVar = 321;
    //             return someVar + anotherVar;
    //           };"
    //         `)
    //     expect(consoleSpy).toHaveBeenCalled()
    //     consoleSpy.mockClear()

    //     await expect.soft(
    //       transform(`
    // function fn() {
    //   hoistedFn()
    //   const anotherVar = 321
    //   function hoistedFn() {
    //     const someVar = 321
    //     return someVar + anotherVar
    //   }
    // }
    //         `),
    //     ).resolves.toMatchInlineSnapshot(`
    //           "function fn() {
    //             let hoistedFn;
    //             hoistedFn();
    //             const anotherVar = 321;
    //             hoistedFn = function () {
    //               const someVar = 321;
    //               return someVar + anotherVar;
    //             };
    //           }"
    //         `)
    //     expect(consoleSpy).toHaveBeenCalled()
    //     consoleSpy.mockClear()

    //     await expect.soft(
    //       transform(`
    // const someTopVar = 123
    // function anotherFn() {
    //   hoistedFn()
    // }
    // const anotherTopVar = 321
    // function hoistedFn() {
    //   const someVar = 321
    //   return someVar + someTopVar + anotherTopVar
    // }
    //         `),
    //     ).resolves.toMatchInlineSnapshot(`
    //           "let hoistedFn;
    //           const someTopVar = 123;
    //           function anotherFn() {
    //             hoistedFn();
    //           }
    //           const anotherTopVar = 321;
    //           hoistedFn = function () {
    //             const someVar = 321;
    //             return someVar + someTopVar + anotherTopVar;
    //           };"
    //         `)
    //     expect(consoleSpy).toHaveBeenCalled()
    //     consoleSpy.mockClear()
    //   })
    // })

    it(`should dont't touch functions with unsafe hoisting`, async () => {
      await expect.soft(
        transform(`
function fn() {
  hoistedFn()
  const anotherVar = 321
  function hoistedFn() {
    const someVar = 321
    return someVar + anotherVar
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"function fn() {
  hoistedFn();
  const anotherVar = 321;
  function hoistedFn() {
    const someVar = 321;
    return someVar + anotherVar;
  }
}"
        `)

      await expect.soft(
        transform(`
hoistedFn()
const anotherVar = 321
function hoistedFn() {
  const someVar = 321
  return someVar + anotherVar
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"hoistedFn();
const anotherVar = 321;
function hoistedFn() {
  const someVar = 321;
  return someVar + anotherVar;
}"
        `)

      await expect.soft(
        transform(`
function fn() {
  hoistedFn()
  const anotherVar = 321
  function hoistedFn() {
    const someVar = 321
    return someVar + anotherVar
  }
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"function fn() {
  hoistedFn();
  const anotherVar = 321;
  function hoistedFn() {
    const someVar = 321;
    return someVar + anotherVar;
  }
}"
        `)

      await expect.soft(
        transform(`
const someTopVar = 123
function anotherFn() {
  hoistedFn()
}
const anotherTopVar = 321
function hoistedFn() {
  const someVar = 321
  return someVar + someTopVar + anotherTopVar
}
        `),
      ).resolves.toMatchInlineSnapshot(`
"const someTopVar = 123;
function anotherFn() {
  hoistedFn();
}
const anotherTopVar = 321;
function hoistedFn() {
  const someVar = 321;
  return someVar + someTopVar + anotherTopVar;
}"
      `)
    })
  })
})
