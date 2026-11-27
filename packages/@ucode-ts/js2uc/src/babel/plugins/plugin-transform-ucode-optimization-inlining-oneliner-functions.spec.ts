/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
import { describe, expect, it } from 'vitest'
import { ucTransform } from './__helpers__/babelTransform.ts'
import { pluginTransformUcodeOptimizationInliningOnelinerFunctions } from './plugin-transform-ucode-optimization-inlining-oneliner-functions.ts'

describe('plugin-transform-ucode-optimization-inlining-oneliner-functions', () => {
  const plugins = [pluginTransformUcodeOptimizationInliningOnelinerFunctions()]
  const transform = async (str: string) => await ucTransform(str, { plugins })

  it(`should don't touch multistatements functions`, async () => {
    await expect.soft(
      transform(`
function fnDecl() {
  print()
  return
}
fnDecl()

const fnExpr = function fnExpr() {
  print()
  print()
}
fnExpr()

const fnArr = () => {
  print()
  return
}
fnArr()

const iifeRes = (function iife() {
  print()
  print()
})()
print(iifeRes)

const iifeArr = (() => {
  print()
  return
})()
print(iifeArr)
      `),
    ).resolves.toMatchInlineSnapshot(`
"function fnDecl() {
  print();
  return;
}
fnDecl();
const fnExpr = function fnExpr() {
  print();
  print();
};
fnExpr();
const fnArr = () => {
  print();
  return;
};
fnArr();
const iifeRes = (function iife() {
  print();
  print();
})();
print(iifeRes);
const iifeArr = (() => {
  print();
  return;
})();
print(iifeArr);"
      `)
  })

  it(`should don't touch oneliners functions with recursion`, async () => {
    await expect.soft(
      transform(`
function fnDecl() {
  return cond() ? fnDecl() : false
}
print(fnDecl())

const fnExpr1 = function() {
  return cond() ? fnExpr1() : false
}
print(fnExpr1())

const fnExpr2 = function fnExprName() {
  return cond() ? fnExprName() : false
}
print(fnExpr2())

const fnArr = () => {
  return cond() ? fnArr() : false
}
print(fnArr())

const iifeRes = (function iife() {
  return cond() ? iife() : false
})()
print(iifeRes());
      `),
    ).resolves.toMatchInlineSnapshot(`
"function fnDecl() {
  return cond() ? fnDecl() : false;
}
print(fnDecl());
const fnExpr1 = function () {
  return cond() ? fnExpr1() : false;
};
print(fnExpr1());
const fnExpr2 = function fnExprName() {
  return cond() ? fnExprName() : false;
};
print(fnExpr2());
const fnArr = () => {
  return cond() ? fnArr() : false;
};
print(fnArr());
const iifeRes = (function iife() {
  return cond() ? iife() : false;
})();
print(iifeRes());"
      `)
  })

  it(`should don't touch oneliners functions with non-const arguments`, async () => {
    await expect.soft(
      transform(`
function fnNonConstArg(arg) {
  return type(arg) === 'number' ? ++arg : arg
}

print(fnNonConstArg(123))

const someConst = 123
print(fnNonConstArg(someConst))
      `),
    ).resolves.toMatchInlineSnapshot(`
"function fnNonConstArg(arg) {
  return type(arg) === 'number' ? ++arg : arg;
}
print(fnNonConstArg(123));
const someConst = 123;
print(fnNonConstArg(someConst));"
      `)
  })

  it('should inline oneliners functions without returned value', async () => {
    await expect.soft(
      transform(`
function fnDecl() {
  return
}
fnDecl()
print(fnDecl())
const fnDeclRes = fnDecl()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
function fnDecl() {}
fnDecl()
print(fnDecl())
const fnDeclRes = fnDecl()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const fnExpr = function fnExpr() {
  return
}
fnExpr()
print(fnExpr())
const fnExprRes = fnExpr()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const fnExpr = function() {}
fnExpr()
print(fnExpr())
const fnExprRes = fnExpr()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const fnArr = () => {
  return
}
fnArr()
print(fnArr())
const fnArrRes = fnArr()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const fnArr = () => null
fnArr()
print(fnArr())
const fnArrRes = fnArr()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const fnArr = () => {}
fnArr()
print(fnArr())
const fnArrRes = fnArr()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(null);"
      `)

    await expect.soft(
      transform(`
const iifeRes = (function iife() {
  return
})();
print(iifeRes);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const iifeRes = null;
print(iifeRes);"
      `)

    await expect.soft(
      transform(`
const iifeRes = function(){}();
print(iifeRes);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const iifeRes = null;
print(iifeRes);"
      `)

    await expect.soft(
      transform(`
const iifeArrRes = (() => {
  return
})();
print(iifeArrRes);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const iifeArrRes = null;
print(iifeArrRes);"
      `)

    await expect.soft(
      transform(`
const iifeArrRes = (() => {})();
print(iifeArrRes);
      `),
    ).resolves.toMatchInlineSnapshot(`
"const iifeArrRes = null;
print(iifeArrRes);"
      `)

    await expect.soft(
      transform(`
const arr = [];
for (let idx = 0, len = 3; idx < len; idx++) {
  push(
    arr,
    ((idx, len) => () => print(idx, ' ', len))(idx, len)
  );
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const arr = [];
for (let idx = 0, len = 3; idx < len; idx++) {
  push(arr, ((idx, len) => () => print(idx, ' ', len))(idx, len));
}"
      `)
  })

  it('should inline oneliners functions with returned value', async () => {
    await expect.soft(
      transform(`
function fnDecl() {
  return print(123)
  return 321
}

fnDecl()
if (fnDecl()) {}
const fnDeclRes = fnDecl()
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(123);
if (print(123)) {}
const fnDeclRes = print(123);"
      `)

    await expect.soft(
      transform(`
function fnDecl() {
  return fn(), 123, null, fn2()
  return 321
}

fnDecl()
if (fnDecl()) {}
const fnDeclRes = fnDecl()
      `),
    ).resolves.toMatchInlineSnapshot(`
"fn(), 123, fn2();
if (fn(), 123, fn2()) {}
const fnDeclRes = (fn(), 123, fn2());"
      `)
  })

  it('should inline oneliners functions with expression body', async () => {
    await expect.soft(
      transform(`
function fnDecl() {
  fn(), 123
}
fnDecl()
if (fnDecl()) {}
const fnDeclRes = fnDecl()
      `),
    ).resolves.toMatchInlineSnapshot(`
"fn(), 123;
if (fn(), 123, null) {}
const fnDeclRes = (fn(), 123, null);"
      `)
  })

  it('should inline oneliners functions with args', async () => {
    await expect.soft(
      transform(`
function identity(arg) {
  return arg
}
identity(123)

const someVar = 'someVarVal'
if (identity(someVar)) {}

const identityRes = identity(someVar)
      `),
    ).resolves.toMatchInlineSnapshot(`
"const someVar = 'someVarVal';
if (someVar) {}"
      `)

    await expect.soft(
      transform(`
function fnDecl(arg1, arg2) {
  return type(arg1) === type(arg2)
}
print(fnDecl())
print(fnDecl(123))
print(fnDecl(123, '123'))

const v1 = 123
const v2 = '123'
if (fnDecl()) {}
if (fnDecl(v1)) {}
if (fnDecl(v1, v2)) {}

const fnDeclRes1 = fnDecl()
const fnDeclRes2 = fnDecl(v1)
const fnDeclRes3 = fnDecl(v1, v2)
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(type(null) === type(null));
print(type(123) === type(null));
print(type(123) === type('123'));
const v1 = 123;
const v2 = '123';
if (type(null) === type(null)) {}
if (type(v1) === type(null)) {}
if (type(v1) === type(v2)) {}
const fnDeclRes1 = type(null) === type(null);
const fnDeclRes2 = type(v1) === type(null);
const fnDeclRes3 = type(v1) === type(v2);"
      `)
  })

  it(`should correct inline oneliners functions with complex args`, async () => {
    await expect.soft(
      transform(`
function fnArgSingleRef(arg) {
  return type(arg) === 'string'
}
function fnArgMultiRef(arg) {
  return type(arg) === 'string' ? arg : null
}

print(fnArgSingleRef(NaN))
print(fnArgMultiRef(NaN))

print(fnArgSingleRef(fnCall()))
print(fnArgMultiRef(fnCall()))

print(fnArgSingleRef(updateExpr++))
print(fnArgMultiRef(updateExpr++))

print(fnArgSingleRef(obj.prop))
print(fnArgMultiRef(obj.prop))

print(fnArgSingleRef(obj?.prop))
print(fnArgMultiRef(obj?.prop))

let someConst
print(fnArgSingleRef(someConst ? someFn() : null))
print(fnArgMultiRef(someConst ? someFn() : null))

let someVar = 0
someVar++
print(fnArgSingleRef(someVar ? someFn() : null))
print(fnArgMultiRef(someVar ? someFn() : null))
      `),
    ).resolves.toMatchInlineSnapshot(`
"function fnArgMultiRef(arg) {
  return type(arg) === 'string' ? arg : null;
}
print(type(NaN) === 'string');
print(fnArgMultiRef(NaN));
print(type(fnCall()) === 'string');
print(fnArgMultiRef(fnCall()));
print(type(updateExpr++) === 'string');
print(fnArgMultiRef(updateExpr++));
print(type(obj.prop) === 'string');
print(fnArgMultiRef(obj.prop));
print(type(obj?.prop) === 'string');
print(fnArgMultiRef(obj?.prop));
let someConst;
print(type(someConst ? someFn() : null) === 'string');
print(fnArgMultiRef(someConst ? someFn() : null));
let someVar = 0;
someVar++;
print(type(someVar ? someFn() : null) === 'string');
print(fnArgMultiRef(someVar ? someFn() : null));"
      `)
  })

  it('should correct inline oneliners functions with additional args', async () => {
    await expect.soft(
      transform(`
function fnDecl(arg) {
  return (null, someFn(), 123, obj.prop, arg)
}

const someVar = 123

fnDecl(someVar, null, sideEffect())
print(fnDecl(someVar, null, sideEffect()))
const fnDeclRes = fnDecl(someVar, null, sideEffect())
      `),
    ).resolves.toMatchInlineSnapshot(`
"const someVar = 123;
someFn(), 123, obj.prop, sideEffect(), someVar;
print((someFn(), 123, obj.prop, sideEffect(), someVar));
const fnDeclRes = (someFn(), 123, obj.prop, sideEffect(), someVar);"
      `)

    await expect.soft(
      transform(`
function fnDecl(arg) {
  (null, someFn(), 123, arg, obj.prop)
}

const someVar = 123

fnDecl(someVar, null, sideEffect())
print(fnDecl(someVar, null, sideEffect()))
const fnDeclRes = fnDecl(someVar, null, sideEffect())
      `),
    ).resolves.toMatchInlineSnapshot(`
"const someVar = 123;
someFn(), 123, someVar, obj.prop, sideEffect();
print((someFn(), 123, someVar, obj.prop, sideEffect(), null));
const fnDeclRes = (someFn(), 123, someVar, obj.prop, sideEffect(), null);"
      `)
  })

  it('should inline carried oneliners functions', async () => {
    await expect.soft(
      transform(`
function fnDecl(arg) {
  return () => 123
}
print(fnDecl(321))
print(fnDecl(321)())
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(() => 123);
print(123);"
      `)

    await expect.soft(
      transform(`
function fnDecl(arg1, arg2) {
  return function (arg3) { return arg1 + arg2 + arg3 }
}
print(fnDecl(1, 2))
print(fnDecl(1, 2)(3))
      `),
    ).resolves.toMatchInlineSnapshot(`
"print(function (arg3) {
  return 1 + 2 + arg3;
});
print(1 + 2 + 3);"
      `)

    await expect.soft(
      transform(`
function fnDecl(arg1, arg2) {
  return (arg3, arg4) => (arg5, arg6) => arg1 + arg2 + arg3 + arg4 + arg5 + arg6
}
print(fnDecl(1, 2))
print(fnDecl(1, 2)(3, 4))
print(fnDecl(1, 2)(3, 4)(5, 6))
      `),
    ).resolves.toMatchInlineSnapshot(`
"print((arg3, arg4) => (arg5, arg6) => 1 + 2 + arg3 + arg4 + arg5 + arg6);
print((arg5, arg6) => 1 + 2 + 3 + 4 + arg5 + arg6);
print(1 + 2 + 3 + 4 + 5 + 6);"
      `)

    await expect.soft(
      transform(`
function fnDecl(arg1, arg2) {
  return (arg3, arg4) => (arg5, arg6) => {
    if (arg5) return arg6
    return null
  }
}
print(fnDecl(1, 2))
print(fnDecl(1, 2)(3, 4))
print(fnDecl(1, 2)(3, 4)(5, 6))
      `),
    ).resolves.toMatchInlineSnapshot(`
"function fnDecl(arg1, arg2) {
  return (arg3, arg4) => (arg5, arg6) => {
    if (arg5) return arg6;
    return null;
  };
}
print(fnDecl(1, 2));
print(fnDecl(1, 2)(3, 4));
print(fnDecl(1, 2)(3, 4)(5, 6));"
      `)
  })

  it('rename top-level bindings that shadow global identifiers', async () => {
    await expect.soft(
      transform(`
const someVar = '123'

function oneLineFn(localArg) {
  return type(localArg) + someVar
}

function fnDecl(arg) {
  const { type } = arg

  function fn() {
    print(type)
    if (someCond) {
      const type = 'anotherVal'
      oneLineFn(type)
    }
  }

  fn()
}

fnDecl(123)
      `),
    ).resolves.toMatchInlineSnapshot(`
"const someVar = '123';
function fnDecl(arg) {
  const {
    type: _type2
  } = arg;
  function fn() {
    print(_type2);
    if (someCond) {
      const _type = 'anotherVal';
      type(_type) + someVar;
    }
  }
  fn();
}
fnDecl(123);"
      `)
  })

  it('inline carried function to it referenced identifier', async () => {
    await expect.soft(
      transform(`
function carriedFnOtherScope(arg) {
  return index(arg);
}
function somefn(arg) {
  function carriedFn(arg) {
    return type(arg);
  }
  return arg ? carriedFn : carriedFnOtherScope
}

const arg = 123;

somefn()(arg);
somefn(true)('321');
      `),
    ).resolves.toMatchInlineSnapshot(`
"const _arg = 123;
index(_arg);
type('321');"
      `)

    await expect.soft(
      transform(`
function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}

function result(arg) {
  return {
    output: arg,
    issues: [],
    success: true,
    addIssue,
  }
}

result('res1').addIssue('issue1')
      `),
    ).resolves.toMatchInlineSnapshot(`
"({
  output: 'res1',
  issues: [],
  success: true,
  addIssue: function (...args) {
    this.success = false;
    push(this.issues, ...args);
  }
}).addIssue('issue1');"
      `)

    await expect.soft(
      transform(`
function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}

function result(arg) {
  return {
    output: arg,
    issues: [],
    success: true,
    addIssue,
  }
}

const res1 = result('res1')
res1.addIssue('issue1')
      `),
    ).resolves.toMatchInlineSnapshot(`
"const res1 = {
  output: 'res1',
  issues: [],
  success: true,
  addIssue: function (...args) {
    this.success = false;
    push(this.issues, ...args);
  }
};
res1.addIssue('issue1');"
      `)

    await expect.soft(
      transform(`
function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}

function result(arg) {
  return {
    output: arg,
    issues: [],
    success: true,
    addIssue,
  }
}

result('res1').addIssue('issue1')
result('res2').addIssue('issue2')
      `),
    ).resolves.toMatchInlineSnapshot(`
"function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}
({
  output: 'res1',
  issues: [],
  success: true,
  addIssue
}).addIssue('issue1');
({
  output: 'res2',
  issues: [],
  success: true,
  addIssue
}).addIssue('issue2');"
      `)

    await expect.soft(
      transform(`
function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}

function result(arg) {
  return {
    output: arg,
    issues: [],
    success: true,
    addIssue,
  }
}

const res1 = result('res1')
const res2 = result('res2')
res1.addIssue('issue1')
res2.addIssue('issue2')
      `),
    ).resolves.toMatchInlineSnapshot(`
"function addIssue(...args) {
  this.success = false;
  push(this.issues, ...args);
}
const res1 = {
  output: 'res1',
  issues: [],
  success: true,
  addIssue
};
const res2 = {
  output: 'res2',
  issues: [],
  success: true,
  addIssue
};
res1.addIssue('issue1');
res2.addIssue('issue2');"
      `)
  })

  it('should cleanup inlining artifacts', async () => {
    await expect.soft(
      transform(`
const obj = {
  prop1: 'value',
  ...{
    prop2: null,
    prop3: 123,
  },
  prop2: 'value',
}
      `),
    ).resolves.toMatchInlineSnapshot(`
"const obj = {
  prop1: 'value',
  prop2: null,
  prop3: 123,
  prop2: 'value'
};"
      `)

    await expect.soft(
      transform(`
const arr = [123, ...[321, 234], 543]
      `),
    ).resolves.toMatchInlineSnapshot(`
"const arr = [123, 321, 234, 543];"
      `)
  })
})
