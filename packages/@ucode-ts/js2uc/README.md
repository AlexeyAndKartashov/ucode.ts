**English** | [Russian](https://github.com/alexeyandkartashov/ucode.ts/blob/master/packages/@ucode-ts/js2uc/README.ru.md)

# @ucode-ts/js2uc

This package is part of the [ucode.ts](https://github.com/alexeyandkartashov/ucode.ts#readme) ecosystem; for a quick start, see the [Quick start](https://github.com/alexeyandkartashov/ucode.ts/tree/master/#quick-start) section.

Node.js library that transforms a supported subset of JavaScript
into source for the ucode runtime. Its default pipeline combines
Babel syntax transforms with plugins that account for differences between
JavaScript and ucode.

```sh
npm i @ucode-ts/js2uc
```

```ts
import { js2uc } from '@ucode-ts/js2uc'

const result = await js2uc(source, { filename: 'src/main.ts' })
if (result) {
  console.log(result.code)
}
```

`js2uc()` is asynchronous and returns `{ code, map }` or `null`. Its options
allow Babel `prePlugins` and `postPlugins`, ucode import-name replacements,
strict-mode control, source-script extension stripping, and optimization
settings.

## Default transforms

The following Babel plugins lower JavaScript syntax before the ucode-specific
rewrites:

- `pluginTransformDestructing` — lowers array/object destructuring into
  assignments and temporary variables.
- `pluginTransformForOf` — converts `for...of` into array iteration. The
  pipeline sets `assumeArray: true`; arbitrary iterables are not supported by
  this transform.
- `pluginTransformLiterals` — rewrites newer literal syntax to simpler
  equivalent forms.
- `pluginTransformMemberExpressionLiterals` — changes property access using
  reserved-word names into bracket notation.
- `pluginTransformOptionalCatchBinding` — supplies a binding for `catch {}`
  syntax, which has no binding in JavaScript.
- `pluginTransformParameters` — lowers default and rest function parameters.
- `pluginTransformRegexpModifiers` — transforms inline regular-expression
  modifier syntax to a form supported by the target.
- `pluginTransformShorthandProperties` — expands object shorthand such as
  `{ value }` to an explicit key/value property.
- `pluginTransformStrictMode` — adds strict mode; enabled by default and
  controlled by `useStrict`.

## ucode compatibility plugins

Plugin names below identify the transforms used in the pipeline.

- `pluginTransformUcodeAdvancedFlattenUnary` — simplifies adjacent unary
  `+`/`-` operators to one operator.
- `pluginTransformUcodeFixMemberExpressionNumber` — turns numeric object
  property keys into string keys, as expected by ucode.
- `pluginTransformUcodeFixPowOrder` — adds parentheses to the right-hand
  exponentiation expression so chained `**` expressions retain JavaScript's
  right-to-left evaluation order.
- `pluginTransformUcodeFixForInitScope` — preserves per-iteration values for
  functions that capture `let` bindings declared in a loop initializer.
- `pluginTransformUcodeFixNumbers` — removes numeric separators, normalizes
  leading-dot decimals such as `.5`, and cleans decimal spellings. BigInt
  literals lose the `n` suffix and are converted to a JavaScript `Number`;
  this does **not** preserve arbitrary-precision BigInt behavior.
- `pluginTransformUcodeFixNumbersOperations` — reconciles JavaScript's single
  `Number` type with ucode's integer/double distinction. It adjusts numeric
  equality and division/remainder results where needed to preserve
  JavaScript-like behavior. See [Numeric equality](#numeric-equality) for how
  it handles comparisons.
- `pluginTransformUcodeFixTypeofToType` — rewrites runtime `typeof value`
  expressions to ucode's `type(value)` call.
- `pluginTransformUcodeFixUndefinedToNull` — maps an unbound `undefined` and
  `void 0` to ucode's `null`.
- `pluginTransformUcodeFixThrowToDie` — rewrites `throw value` to ucode's
  `die(value)`.
- `pluginTransformUcodeFixTryFinally` — lowers `finally` blocks and ensures
  their statements are emitted on normal exits, `return`, `break`, `continue`,
  and error paths.
- `pluginTransformUcodeFixLetConst` — normalizes declarations in loop headers
  and changes non-loop `let` declarations to `const` when their bindings are
  never reassigned.
- `pluginTransformUcodeFixUsageBeforeDeclaration` — compensates for ucode's
  lack of declaration hoisting when bundled code refers to a declaration that
  appears later. See [Declaration order](#declaration-order).
- `pluginTransformUcodeFixInOperator` — preserves JavaScript's prototype-aware
  behavior for the `in` operator and lowers `for...in` to walk the object and
  its prototype chain. See [JavaScript `in`](#javascript-in-operator).
- `pluginTransformUcodeFixDollarInVariableName` — renames bindings containing
  `$` to generated identifiers and updates their references.
- `pluginTransformUcodeFixImportMemberNew` — corrects imported constructor
  names. By default, `uclient` and `struct` imports map `_new` and `create` to
  `new`; `importMemberNewReplacements` can override or extend the mapping.
- `pluginTransformUcodeFixExportFunction` — reshapes exported function
  declarations, including assigning a name to an anonymous default-exported
  function.
- `pluginTransformUcodeFixExportFrom` — rewrites named re-exports through
  explicit imports and intermediate bindings. `export *` is rejected because
  ucode does not support it.
- `pluginTransformUcodeFixModuleExportsToReturn` — converts top-level
  `module.exports`/`exports` assignments to the returned module object expected
  by ucode.
- `pluginTransformUcodeAdvancedImportStripScriptsExtname` — strips `.js`,
  `.ts`, `.mjs`, `.mts`, `.cjs`, or `.cts` from import, `require()`, and
  `loadfile()` string paths. Enabled by default; configurable with
  `stripSourceScriptExtensions`.
- `pluginTransformUcodeAdvancedRequirePathToModuleName` — converts string
  arguments to `require()` into ucode module names. Absolute paths and
  parent-relative (`../`) paths produce a compile-time error; use `./` paths
  or UCM names instead.
- `pluginTransformUcodeAdvancedStripImportAwait` — removes `await` only from
  `await import(...)`, which becomes a synchronous module load. Other
  `await` expressions and `async` functions produce an error because ucode
  does not support Promises or asynchronous functions.

### Exponentiation order

JavaScript evaluates chained exponentiation from right to left: `2 ** 3 ** 4`
means `2 ** (3 ** 4)`. `pluginTransformUcodeFixPowOrder` makes that grouping
explicit by parenthesizing a right-hand exponentiation expression:

```js
2 **
  (3 **
    (4 **
      (5(
        // becomes 2 ** (3 ** (4 ** 5))
        2 ** 3,
      ) **
        4))) // remains (2 ** 3) ** 4
```

### Captured `let` bindings in loop initializers

In JavaScript, a function created inside a loop with a `let` initializer
captures that iteration's binding. `pluginTransformUcodeFixForInitScope`
preserves this behavior for functions that reference those bindings by wrapping
the function in an immediately invoked arrow function and passing the current
loop value:

```js
for (let i = 0; i < 3; i++) {
  callbacks.push(() => i)
}
```

The callback is transformed like this:

```js
callbacks.push(
  (
    (i) => () =>
      i
  )(i),
)
```

The transform also handles `for...in` and `for...of` loops with `let`
declarations, destructured loop bindings, and function expressions and methods.
It leaves functions that do not capture a loop binding unchanged. It applies
only to `let` declarations in loop initializers; it does not provide this
per-iteration capture behavior for `var` or `const`.

### Numeric equality

JavaScript has one `Number` type, while ucode distinguishes integers (`int`)
from floating-point numbers (`double`). That can make a strict comparison
surprising to JavaScript developers: ucode evaluates `0.1 - 0.1` as a `double`
equal to `0.0`, but not strictly equal to the integer `0`. Thus, without a
rewrite, `0.1 - 0.1 === 0` is `false`, unlike in JavaScript.

`pluginTransformUcodeFixNumbersOperations` analyzes the operands of numeric
equality comparisons and rewrites the operator according to the types it can
infer:

- If both operands are inferred as `int`, or both as `double`, a non-strict
  comparison (`==` / `!=`) becomes strict (`===` / `!==`). The operands have
  the same ucode type, so strict comparison is safe. For example, `1 == 2`
  becomes `1 === 2`.
- If static analysis can establish that both operands are numeric, but cannot
  prove they have the same concrete type (for example, `int` versus `double`,
  or a numeric expression whose `int`/`double` subtype is uncertain), a strict
  comparison (`===` / `!==`) becomes non-strict (`==` / `!=`) so the numeric
  values compare as JavaScript `Number`s. For example, `0.1 - 0.1 === 0`
  becomes `0.1 - 0.1 == 0`, which evaluates to `true`.
- If an operand's type is unknown and it may be non-numeric, a strict
  comparison is routed through a generated helper, provided both operands are
  considered potentially numeric by the analysis. At runtime, the helper uses
  strict comparison for values of the same type and for non-numeric values; it
  uses non-strict comparison only when both values are numbers (`int` or
  `double`). If an operand is known not to be numeric, the comparison is left
  unchanged. A non-strict comparison with unknown types is also left unchanged.

The generated helper is equivalent to:

```js
function looseEqIfNums(eq, l, r, tl, tr) {
  const tL = tl ?? type(l)
  const tR = tr ?? type(r)
  if (tL === tR) return eq ? l === r : l !== r
  if ((tL === 'int' || tL === 'double') && (tR === 'int' || tR === 'double')) {
    return eq ? l == r : l != r
  }
  return eq ? l === r : l !== r
}
```

For example, in `function isZero(value) { return value === 0 }`, the parameter's
type is not known statically, so the strict comparison uses the helper. If
`value` is numeric, it compares numerically across `int` and `double`; for
other types it retains strict equality. The `eq` argument selects equality
(`true`) or inequality (`false`), and `tl` / `tr` are operand types already
known to the transform when available.

For more comparison transformation cases, see the
[equality tests](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/src/babel/plugins/plugin-transform-ucode-fix-numbers-ops.spec.ts#L9).

### Division and remainder

ucode chooses integer or floating-point arithmetic based on the operand types.
In particular, dividing two integers performs integer division, which
discard a fractional part.
The transform ensures division is performed as double arithmetic: if neither
operand is statically known to be a `double`, it adds `0.0` to the left
operand. It then passes the result through a helper that converts whole-valued
doubles to `int`, while leaving fractional results as `double`.

In ucode, the result type depends on the operand types. Without a transform,
integer division truncates, while a double operand produces a double:

```ucode
5 / 5     // value: 1,   type: int
5.0 / 5   // value: 1,   type: double
5 / 2     // value: 2,   type: int
5.0 / 2   // value: 2.5, type: double
```

To preserve JavaScript's `/` behavior, js2uc emits double arithmetic and then
converts whole-valued results back to `int`. The resulting ucode values and
types are:

| JavaScript expression | Transformed ucode expression | Value | `type()` |
| --------------------- | ---------------------------- | ----: | -------- |
| `5 / 2`               | `_d2iIfPsbl((5 + 0.0) / 2)`  | `2.5` | `double` |
| `5 / 5`               | `_d2iIfPsbl((5 + 0.0) / 5)`  |   `1` | `int`    |

For `%`, when both operands are statically known to be `int`, ucode's integer
remainder already has the desired behavior and the expression is left alone.
Otherwise, the result goes through the same helper: fractional remainders stay
`double`, while whole-valued results become `int`. Their resulting values and
types are:

```ucode
5 % 2   // remains 5 % 2; value: 1,   type: int
5.5 % 2 // _d2iIfPsbl(5.5 % 2); value: 1.5, type: double
5 % 5.5 // _d2iIfPsbl(5 % 5.5); value: 0,   type: int
```

The generated helper is equivalent to:

```js
function d2iIfPsbl(x) {
  return x % 1 == 0 ? int(x) : x
}
```

For more `/` and `%` transformation cases, see the
[division and remainder tests](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/src/babel/plugins/plugin-transform-ucode-fix-numbers-ops.spec.ts#L296).

### JavaScript `in` operator

In JavaScript, `key in object` is true when the property exists on the object
itself **or anywhere in its prototype chain**. In ucode, `in` checks only the
object's own properties, like the ucode runtime function `exists(object, key)`.
Using ucode's operator directly would therefore change the result for inherited
properties.

`pluginTransformUcodeFixInOperator` rewrites JavaScript `in` expressions to a
generated helper that checks the object and then walks its prototypes with
ucode's `proto()` function. For example, a property such as `toString` inherited
by a JavaScript object is still found:

```js
// JavaScript source
const hasToString = 'toString' in obj
```

The transformed ucode is equivalent to:

```js
function _in(k, o) {
  let _o = o
  while (_o) {
    /* js2uc-ignore */
    if (k in _o) return true
    _o = proto(_o)
  }
  return false
}

const hasToString = _in('toString', obj)
```

The helper checks each object's own properties with ucode's `in`, then advances
to its prototype; this reproduces JavaScript's prototype-inclusive lookup. The
helper name is generated (shown as `_in` here) and may differ if that name is
already in use.

The plugin also handles `for...in`. Since ucode's `for...in` visits only the
current object's own properties, the transform emits a loop over the object and
then each prototype:

```js
// JavaScript source
for (let key in obj) {
  print(key)
  print(obj[key])
}
```

Equivalent transformed ucode:

```js
let _obj = obj
while (_obj) {
  /* js2uc-ignore */
  for (let key in _obj) {
    print(key)
    print(_obj[key])
  }
  _obj = proto(_obj)
}
```

The `js2uc-ignore` comment keeps the inner `for...in` as a ucode own-property
iteration; the outer `while` advances through the prototype chain.

## Optimizations

`js2uc()` enables both optimizations by default. Set `optimization: false` to
disable them together, or pass an object to switch them independently.
Disabling inlining is generally **not recommended**: the declaration-order
repair plugin cannot safely fix every function declaration moved behind its
use in a bundle. Inlining eliminates a large share of such calls—and therefore
many possible runtime failures—before the repair pass runs. If you need to
disable an optimization, prefer turning off only call reduction while keeping
inlining enabled, for example `optimization: { reduceFunctionsCalling: false }`.

### Declaration order

JavaScript hoists function declarations within their scope: a function can be
called before its textual declaration. ucode does not hoist declarations; code
that relies on JavaScript's behavior can fail when emitted as a sequential
ucode script. This becomes especially relevant after bundling, where module
concatenation can put a use before the function's declaration.

`pluginTransformUcodeFixUsageBeforeDeclaration`
([implementation](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/src/babel/plugins/plugin-transform-ucode-fix-usage-before-declaration.ts))
is part of the default `js2uc()` pipeline. It runs after one-line function
inlining when inlining is enabled, or in the standard transform pipeline when
inlining is disabled. It tries to make remaining use-before-declaration cases
safer:

- For a variable with an earlier reference, it can introduce a `let` declaration
  before that reference. The initializer or assignment stays at its original
  point, so this does **not** move initialization earlier or guarantee that a
  call observes the initialized value.
- For a function declaration used earlier in the same scope, it can move the
  declaration earlier when the move is safe with respect to variables captured
  from that scope. This allows simple functions with no such dependencies to
  appear before their calls.

This is a targeted repair, **not JavaScript-style hoisting** and not a general
solution for arbitrary bundle ordering. In particular, the plugin leaves a
function declaration in place when moving it could make a captured variable
unavailable at an earlier call site; it does not move variable initializers;
and it skips variable declarations directly in `for` initializers. In those
cases, the output may still depend on declaration order. Keep related
declarations and their initialization order explicit, and do not rely on this
plugin to preserve every JavaScript temporal-dead-zone or hoisting behavior.

For example, a simple function declaration can be moved before its use:

```js
// Input order
run()
function run() {
  print('ready')
}
```

The transformed output can place `function run` before `run()`, so ucode sees
the definition before the call.

### Inline short functions and clean up (`inliningOnelinerFunctions`)

`pluginTransformUcodeOptimizationInliningOnelinerFunctions` substitutes an
eligible short function's body at its call site. By default, the generated
body must be no longer than 150 characters; change the limit with
`inliningOnelinerFunctionsMaxLength`. A function can be a declaration, function
expression, or arrow function. For a block-bodied function, the plugin accepts
an empty body, a body whose first statement is `return`, or a single expression
statement. In the first-`return` case, the inline expansion uses that return
expression; statements after it are not included. Recursive functions and
functions with a multi-statement nested function are not inlined. Parameters
must be simple identifiers, and their arguments are substituted only when
doing so is considered safe (for example, an expression that would run more
than once is generally not copied into multiple uses).

Inlining is repeated because substituting one small function can expose
another. The plugin also performs related cleanup while traversing the program:
it removes unused function declarations and some unused function-valued
bindings, pure expression statements, and unused pure variable initializers;
selects a branch of a conditional expression with a statically known literal
test; and expands array/object literal spreads. These are targeted transforms,
not general dead-code or constant propagation.

Inlining can be disabled with
`optimization: { inliningOnelinerFunctions: false }`, but this is generally
discouraged for the declaration-order reasons above. Adjust the generated-body
limit instead to control which functions are inlined:

```ts
js2uc(source, {
  inliningOnelinerFunctionsMaxLength: 200,
  optimization: { inliningOnelinerFunctions: true },
})
```

### Reuse calls to pure ucode globals (`reduceFunctionsCalling`)

`pluginTransformUcodeOptimizationReduceFunctionsCalling` avoids repeating
selected one-argument ucode global calls when the argument is a stable binding
or a string, number, or boolean literal. The exact allowlist is maintained in
[`KNOWN_PURE_GLOBALS`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/js2uc/src/babel/plugins/plugin-transform-ucode-optimization-reduce-functions-calling.ts).
Calls with multiple arguments, non-allowlisted functions, locally shadowed
names, and bindings that may be reassigned are not cached. This optimization
does not assume that arbitrary JavaScript functions are pure.

For reference, the allowlist is pure global functions: `b64dec`, `b64enc`, `chr`, `gmtime`, `hex`,
`hexdec`, `hexenc`, `int`, `iptoarr`, `lc`, `loadstring`, `localtime`, `ltrim`,
`ord`, `regexp`, `require`, `reverse`, `rtrim`, `sprintf`, `trim`, `type`,
`uc`, and `uchr`.

When it finds at least two eligible calls, the plugin creates a temporary
holding the result and replaces those calls with the temporary. It places the
declaration at the nearest common statement boundary for all of the calls,
without moving it outside their nearest enclosing `BlockStatement` (`{ ... }`).
Bindings declared in a `for` loop initializer, such as `for (let i = 0; ...)`,
are skipped rather than cached. For other bindings, the placement is determined
by the calls' common control-flow location and block boundary.

Disable it independently with
`optimization: { reduceFunctionsCalling: false }`.

### Example: `isEqual` from `loudash.ucode`

The relevant helpers in `loudash.ucode` are small predicates; the primitive
operations `type`, `length`, `keys`, and `exists` below are ucode runtime
globals, not JavaScript helper functions. The predicates come from
[`numbers.uc.ts`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/src/numbers.uc.ts) and
[`loudash.uc.ts`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/ucode/loudash.ucode/src/loudash.uc.ts):

```js
function isInteger(arg) {
  return type(arg) === 'int'
}

function isFloat(arg) {
  return type(arg) === 'double'
}

function isNumber(arg) {
  return isInteger(arg) || isFloat(arg)
}

function isArray(arg) {
  return type(arg) === 'array'
}

function isPlainObject(arg) {
  return type(arg) === 'object'
}

function isEqual(a, b) {
  // js2uc-ignore
  if (a === b) return true

  if (isNumber(a) && isNumber(b)) {
    // prettier-ignore
    // js2uc-ignore
    return a !== a && b !== b // NaN && NaN
      ? true
      : a == b
  }

  if (type(a) !== type(b)) return false

  if (isArray(a) && isArray(b)) {
    const lenA = length(a)
    if (lenA !== length(b)) return false
    for (let idx = 0; idx < lenA; idx++) {
      if (!isEqual(a[idx], b[idx])) return false
    }
    return true
  } else if (isPlainObject(a) && isPlainObject(b)) {
    const keys1 = keys(a)
    const keys2 = keys(b)
    if (length(keys1) !== length(keys2)) return false
    for (const key of keys1) {
      if (!exists(b, key) || !isEqual(a[key], b[key])) return false
    }
    for (const key of keys2) {
      if (!exists(a, key)) return false
    }
    return true
  }

  return false
}
```

The code keeps the `isEqual` logic and relevant helper implementations, while
omitting TypeScript type annotations and module imports.

The short predicates can be inlined, so the repeated `type(a)` and `type(b)`
calls become visible to the call-reduction optimization. Its output is
equivalent to:

```js
function isEqual(a, b) {
  if (a === b) return true
  const _t_a = type(a)
  const _t_b = type(b)
  if ((_t_a === 'int' || _t_a === 'double') && (_t_b === 'int' || _t_b === 'double')) return a !== a && b !== b ? true : a == b
  if (_t_a !== _t_b) return false
  if (_t_a === 'array' && _t_b === 'array') {
    const lenA = length(a)
    if (lenA !== length(b)) return false
    for (let idx = 0; idx < lenA; idx++) if (!isEqual(a[idx], b[idx])) return false
    return true
  } else if (_t_a === 'object' && _t_b === 'object') {
    let keys2
    let keys1
    keys1 = keys(a)
    keys2 = keys(b)
    if (length(keys1) !== length(keys2)) return false
    for (let _i = 0, _len = length(keys1); _i < _len; _i++) {
      const key = keys1[_i]
      if (!exists(b, key) || !isEqual(a[key], b[key])) return false
    }
    for (let _i2 = 0, _len2 = length(keys2); _i2 < _len2; _i2++) {
      const key = keys2[_i2]
      if (!exists(a, key)) return false
    }
    return true
  }
  return false
}
```

Notice where `_t_a` and `_t_b` are declared: **not** at the top of the
function, but immediately after `if (a === b) return true`. Computing the
types earlier would perform work even when the first comparison succeeds.
The optimizer inserts the cached calls where they are first needed, after that
early return, and then reuses them for the number, array, and object checks.

### Smart comments: `js2uc-ignore`

Put `// js2uc-ignore` or `/* js2uc-ignore */` immediately before a statement or
other syntax node to tell js2uc plugin visitors to leave that node alone:

```js
// js2uc-ignore
if (value === 0) {
  // Keep this expression as written instead of applying js2uc rewrites.
  value
}
```

The marker is checked on the node and its ancestors, so marking a containing
function or block also protects nodes inside it from those plugin visitors.
This is a per-node opt-out, not a switch for the whole pipeline or a guarantee
that unrelated Babel transforms will skip the code. The marker is exported as
`JS2UC_IGNORE_COMMENT`. The generated code may retain the marker comment;
`JS2UC_IGNORE_COMMENT_RE` can be used with `replaceAll()` to strip it if
desired.

## Limits

This is a source transformer, not a JavaScript runtime or a complete
JavaScript-compatibility layer. In particular, asynchronous functions and
Promises are unsupported, `for...of` assumes arrays, `export *` is unsupported,
and BigInt literals are converted to ordinary numbers.

## API

- `js2uc(source, options?)` — asynchronous transform using the default ucode
  pipeline; returns `{ code, map }` or `null`.
- `babelUc(source, options?)` — lower-level Babel wrapper. Pass Babel plugins
  through `options.plugins`; it does not add the `js2uc()` default pipeline.
- `getBabelUcOptions`, `getBabelUcPluginsOptions`, and `getBabelUcPlugins` —
  helpers for inspecting or composing transform configuration.
- `stripSourceScriptExtensions(path)` — removes a supported JS/TS source
  extension from a path.
- `ucodePlugin`, `ucodePluginVisitors`, `isUcodeNode`, and `TUcodeNode` —
  helpers and types for authoring plugins that operate on ucode-compatible
  Babel nodes.

The package also exports `JS2UC_IGNORE_COMMENT`, `JS2UC_IGNORE_COMMENT_RE`, and
`KNOWN_GLOBAL_IDS`.

## ucode modules

For a diagram to help understand how modules work in ucode, see the
[module-loading documentation in `@ucode-ts/rolldown`](https://github.com/alexeyandkartashov/ucode.ts/tree/master/packages/@ucode-ts/rolldown#ucode-module-loading).
