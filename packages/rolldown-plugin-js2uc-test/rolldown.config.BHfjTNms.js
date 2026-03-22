import { createRequire } from 'node:module'
import { defineConfig } from 'rolldown'
import { internal } from 'rolldown-external-internal'
import { defineConfigUcodeProgram, defineConfigUcodeProgramRequirable } from '@ucode-ts/rolldown'
import 'rolldown-plugin-paths'

//#region \0rolldown/runtime.js
const injected_original_dirname$1 = '\0rolldown'
const injected_original_filename$1 = '\0rolldown/runtime.js'
const injected_original_import_meta_url$1 =
  'file:///D:/projects/openwrt/openwrt-wizard/dev/packages/rolldown-plugin-js2uc-test/%00rolldown/runtime.js'
var __create = Object.create
var __defProp = Object.defineProperty
var __name = (target, value) =>
  __defProp(target, 'name', {
    value,
    configurable: true,
  })
var __getOwnPropDesc = Object.getOwnPropertyDescriptor
var __getOwnPropNames = Object.getOwnPropertyNames
var __getProtoOf = Object.getPrototypeOf
var __hasOwnProp = Object.prototype.hasOwnProperty
var __esm = (fn, res) =>
  function () {
    return (fn && (res = (0, fn[__getOwnPropNames(fn)[0]])((fn = 0))), res)
  }
var __esmMin = (fn, res) => () => (fn && (res = fn((fn = 0))), res)
var __commonJS = (cb, mod) =>
  function () {
    return (mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports)
  }
var __commonJSMin = (cb, mod) => () => (mod || cb((mod = { exports: {} }).exports, mod), mod.exports)
var __exportAll = (all, no_symbols) => {
  let target = {}
  for (var name in all) {
    __defProp(target, name, {
      get: all[name],
      enumerable: true,
    })
  }
  if (!no_symbols) {
    __defProp(target, Symbol.toStringTag, { value: 'Module' })
  }
  return target
}
var __copyProps = (to, from, except, desc) => {
  if ((from && typeof from === 'object') || typeof from === 'function') {
    for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
      key = keys[i]
      if (!__hasOwnProp.call(to, key) && key !== except) {
        __defProp(to, key, {
          get: ((k) => from[k]).bind(null, key),
          enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable,
        })
      }
    }
  }
  return to
}
var __reExport = (target, mod, secondTarget) => (
  __copyProps(target, mod, 'default'),
  secondTarget && __copyProps(secondTarget, mod, 'default')
)
var __toESM = (mod, isNodeMode, target) => (
  (target = mod != null ? __create(__getProtoOf(mod)) : {}),
  __copyProps(
    isNodeMode || !mod || !mod.__esModule ?
      __defProp(target, 'default', {
        value: mod,
        enumerable: true,
      })
    : target,
    mod,
  )
)
var __toCommonJS = (mod) =>
  __hasOwnProp.call(mod, 'module.exports') ? mod['module.exports'] : __copyProps(__defProp({}, '__esModule', { value: true }), mod)
var __toBinaryNode = (base64) => new Uint8Array(Buffer.from(base64, 'base64'))
var __toBinary = /* @__PURE__ */ (() => {
  var table = new Uint8Array(128)
  for (var i = 0; i < 64; i++) {
    table[
      i < 26 ? i + 65
      : i < 52 ? i + 71
      : i < 62 ? i - 4
      : i * 4 - 205
    ] = i
  }
  return (base64) => {
    var n = base64.length,
      bytes = new Uint8Array((((n - (base64[n - 1] == '=') - (base64[n - 2] == '=')) * 3) / 4) | 0)
    for (var i = 0, j = 0; i < n; ) {
      var c0 = table[base64.charCodeAt(i++)],
        c1 = table[base64.charCodeAt(i++)]
      var c2 = table[base64.charCodeAt(i++)],
        c3 = table[base64.charCodeAt(i++)]
      bytes[j++] = (c0 << 2) | (c1 >> 4)
      bytes[j++] = (c1 << 4) | (c2 >> 2)
      bytes[j++] = (c2 << 6) | c3
    }
    return bytes
  }
})()
var __require = /* @__PURE__ */ createRequire(import.meta.url)

//#endregion
//#region rolldown.config.ts
const injected_original_dirname = 'D:\\projects\\openwrt\\openwrt-wizard\\dev\\packages\\rolldown-plugin-js2uc-test'
const injected_original_filename = 'D:\\projects\\openwrt\\openwrt-wizard\\dev\\packages\\rolldown-plugin-js2uc-test\\rolldown.config.ts'
const injected_original_import_meta_url =
  'file:///D:/projects/openwrt/openwrt-wizard/dev/packages/rolldown-plugin-js2uc-test/rolldown.config.ts'
var rolldown_config_default = defineConfig([
  defineConfigUcodeProgram({
    input: './src/wizard.ts',
    external: internal(['[:relatives:]', '!./generators/nginx.uc.ts']),
  }),
  defineConfigUcodeProgramRequirable({
    input: './src/generators/nginx.uc.ts',
    external: internal('[:relatives:]'),
    output: { dir: './dist/generators' },
  }),
])

//#endregion
export { rolldown_config_default as default }
//# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoicm9sbGRvd24uY29uZmlnLkJIZmpUTm1zLmpzIiwibmFtZXMiOltdLCJzb3VyY2VzIjpbInJvbGxkb3duLmNvbmZpZy50cyJdLCJzb3VyY2VzQ29udGVudCI6WyJpbXBvcnQgeyBkZWZpbmVDb25maWcgfSBmcm9tICdyb2xsZG93bidcbi8vIGltcG9ydCBzaGViYW5nIGZyb20gJ3JvbGx1cC1wbHVnaW4tc2hlYmFuZy1iaW4nXG5pbXBvcnQgeyBpbnRlcm5hbCB9IGZyb20gJ3JvbGxkb3duLWV4dGVybmFsLWludGVybmFsJ1xuaW1wb3J0IHsgZGVmaW5lQ29uZmlnVWNvZGVQcm9ncmFtLCBkZWZpbmVDb25maWdVY29kZUxpYlJlcXVpcmFibGUsIGRlZmluZUNvbmZpZ1Vjb2RlTGliTW9kdWxlLCBkZWZpbmVDb25maWdVY29kZVByb2dyYW1SZXF1aXJhYmxlIH0gZnJvbSAnQHVjb2RlLXRzL3JvbGxkb3duJ1xuaW1wb3J0IHsgcGF0aHMgfSBmcm9tICdyb2xsZG93bi1wbHVnaW4tcGF0aHMnXG5cbmV4cG9ydCBkZWZhdWx0IGRlZmluZUNvbmZpZyhbXG4gIGRlZmluZUNvbmZpZ1Vjb2RlUHJvZ3JhbSh7XG4gICAgaW5wdXQ6ICcuL3NyYy93aXphcmQudHMnLFxuICAgIGV4dGVybmFsOiBpbnRlcm5hbChbXG4gICAgICAnWzpyZWxhdGl2ZXM6XScsXG4gICAgICAnIS4vZ2VuZXJhdG9ycy9uZ2lueC51Yy50cycsXG4gICAgXSksXG4gICAgLy8gdHJlZXNoYWtlOiB7XG4gICAgLy8gICAvLyAvLyDQrdGC0L4g0L7RgtC60LvRjtGH0LDQtdGCINCz0LXQvdC10YDQsNGG0LjRjiAjcmVnaW9uINCw0L3QvdC+0YLQsNGG0LjQuVxuICAgIC8vICAgbW9kdWxlU2lkZUVmZmVjdHM6IGZhbHNlLFxuICAgIC8vICAgLy8gLy8g0JXRgdC70Lgg0LjRgdC/0L7Qu9GM0LfRg9C10YLRgdGPINC/0L7RgdC70LXQtNC90Y/RjyDQstC10YDRgdC40Y8sINC/0YDQvtCy0LXRgNGMINGC0LDQutC20LUg0Y3RgtC+0YIg0YTQu9Cw0LM6XG4gICAgLy8gICBhbm5vdGF0aW9uczogZmFsc2UsXG4gICAgLy8gICBjb21tb25qczogdHJ1ZSxcbiAgICAvLyB9LFxuICAgIC8vIHBsdWdpbnM6IFtcbiAgICAvLyAgIHNoZWJhbmcoe1xuICAgIC8vICAgICBpbmNsdWRlOiAnLi9zcmMvd2l6YXJkLnRzJyxcbiAgICAvLyAgICAgcHJlc2VydmU6IGZhbHNlLFxuICAgIC8vICAgICBzaGViYW5nOiAnIyEvdXNyL2Jpbi9lbnYgdWNvZGUnXG4gICAgLy8gICB9KSxcbiAgICAvLyBdLFxuICB9KSxcbiAgZGVmaW5lQ29uZmlnVWNvZGVQcm9ncmFtUmVxdWlyYWJsZSh7XG4gICAgaW5wdXQ6ICcuL3NyYy9nZW5lcmF0b3JzL25naW54LnVjLnRzJyxcbiAgICBleHRlcm5hbDogaW50ZXJuYWwoJ1s6cmVsYXRpdmVzOl0nKSxcbiAgICBvdXRwdXQ6IHtcbiAgICAgIGRpcjogJy4vZGlzdC9nZW5lcmF0b3JzJyxcbiAgICB9LFxuICB9KSxcblxuICAvLyBkZWZpbmVDb25maWdVY29kZVByb2dyYW0oe1xuICAvLyAgIGlucHV0OiAnLi9zcmMvd2l6YXJkLnRzJyxcbiAgLy8gICBleHRlcm5hbDogJ2xvdWRhc2gnLFxuICAvLyAgIHBsYXRmb3JtOiAnbm9kZScsXG4gIC8vICAgLy8gZXh0ZXJuYWw6ICcuL2dlbmVyYXRvcnMvbmdpbngudWMudHMnLFxuICAvLyAgIC8vIGV4dGVybmFsOiBpbnRlcm5hbChbXG4gIC8vICAgLy8gICAnWzpyZWxhdGl2ZXM6XScsXG4gIC8vICAgLy8gICAnIS4vZ2VuZXJhdG9ycy9uZ2lueC51Yy50cycsXG4gIC8vICAgLy8gXSksXG4gIC8vICAgLy8gZHRzOiB7XG4gIC8vICAgLy8gICBzb3VyY2VtYXA6IHRydWUsXG4gIC8vICAgLy8gICAvLyBveGM6IGZhbHNlLFxuICAvLyAgIC8vICAgLy8gdHNjb25maWc6ICcuL3RzY29uZmlnLnBrZy5qc29uJyxcbiAgLy8gICAvLyAgIC8vIG94YzogdHJ1ZSxcbiAgLy8gICAvLyAvLyAgIC8vIHNvdXJjZW1hcDogJ2lubGluZScsXG4gIC8vICAgLy8gfSxcbiAgLy8gICAvLyBkdHM0dWNtOiB7XG4gIC8vICAgLy8gICAvLyBpbmRleER0czogdHJ1ZSxcbiAgLy8gICAvLyB9LFxuICAvLyAgIC8vIHJlc29sdmU6IHtcbiAgLy8gICAvLyAgIGFsaWFzOiBPYmplY3QuZnJvbUVudHJpZXMoXG4gIC8vICAgLy8gICAgIE9iamVjdC5lbnRyaWVzKHJlcGxhY2VtZW50cykubWFwKChbZnJvbSwgdG9dKSA9PiBbZnJvbSwgYFxcMCR7ZnJvbX1gXSlcbiAgLy8gICAvLyAgIClcbiAgLy8gICAvLyAgIC8vIGFsaWFzOiB7XG4gIC8vICAgLy8gICAvLyAgICcuL2dlbmVyYXRvcnMvbmdpbngudWMudHMnOiBmYWxzZVxuICAvLyAgIC8vICAgLy8gfSxcbiAgLy8gICAvLyB9LFxuICAvLyAgIHBsdWdpbnM6IFtcbiAgLy8gICAgIC8vIHBhdGhzKHtcbiAgLy8gICAgIC8vICAgJy4vZ2VuZXJhdG9ycy9uZ2lueC51Yy50cyc6ICcuL25naW54LnVjJyxcbiAgLy8gICAgIC8vIH0pLFxuICAvLyAgIC8vICAge1xuICAvLyAgIC8vICAgICBuYW1lOiAncGF0aC1yZXBsYWNlJyxcbiAgLy8gICAvLyAgICAgcmVzb2x2ZUlkKHNvdXJjZSwgaW1wb3J0ZXIpIHtcbiAgLy8gICAvLyAgICAgICBzd2l0Y2goc291cmNlKSB7XG4gIC8vICAgLy8gICAgICAgICBjYXNlICcuL2dlbmVyYXRvcnMvbmdpbngudWMudHMnOlxuICAvLyAgIC8vICAgICAgICAgICByZXR1cm4gZmFsc2VcbiAgLy8gICAvLyAgICAgICAgIGRlZmF1bHQ6XG4gIC8vICAgLy8gICAgICAgICAgIHJldHVybiBudWxsXG4gIC8vICAgLy8gICAgICAgfVxuICAvLyAgIC8vICAgICAgIC8vIGNvbnNvbGUubG9nKCdzb3VyY2UsIGltcG9ydGVyJywgc291cmNlLCBpbXBvcnRlcilcbiAgLy8gICAvLyAgICAgICAvLyBpZiAoc291cmNlID09PSAnLi9zcGVjaWZpYy1tb2R1bGUnICYmIGltcG9ydGVyLmluY2x1ZGVzKCd0YXJnZXQtZmlsZScpKSB7XG4gIC8vICAgLy8gICAgICAgLy8gICByZXR1cm4gJy4vc3JjL3JlcGxhY2VtZW50LW1vZHVsZS5qcyc7IC8vINCS0L7Qt9Cy0YDQsNGJ0LDQtdC8INC90L7QstGL0Lkg0L/Rg9GC0YxcbiAgLy8gICAvLyAgICAgICAvLyB9XG4gIC8vICAgLy8gICAgICAgLy8gcmV0dXJuIG51bGw7IC8vINCf0LXRgNC10LTQsNC10Lwg0YPQv9GA0LDQstC70LXQvdC40LUg0YHRgtCw0L3QtNCw0YDRgtC90L7QvNGDINGA0LXQt9C+0LvQstC10YDRg1xuICAvLyAgIC8vICAgICB9XG4gIC8vICAgLy8gICB9XG4gIC8vICAgXSxcbiAgLy8gICBvdXRwdXQ6IHtcbiAgLy8gICAgIC8vIHBhdGhzOiBPYmplY3QuZnJvbUVudHJpZXMoXG4gIC8vICAgICAvLyAgIE9iamVjdC5lbnRyaWVzKHJlcGxhY2VtZW50cykubWFwKChbZnJvbSwgdG9dKSA9PiBbYFxcMCR7ZnJvbX1gLCB0b10pXG4gIC8vICAgICAvLyApXG4gIC8vICAgICAvLyBwYXRocyhpZCkge1xuICAvLyAgICAgLy8gICBjb25zb2xlLmxvZygnaWQnLCBpZClcbiAgLy8gICAgIC8vICAgcmV0dXJuIGlkXG4gIC8vICAgICAvLyB9LFxuICAvLyAgICAgLy8gcGF0aHMoaWQpIHtcbiAgLy8gICAgIC8vICAgcmV0dXJuIGlkLnN0YXJ0c1dpdGgoJ1xcMCcpXG4gIC8vICAgICAvLyAgICAgPyByZXBsYWNlbWVudHNbaWQuc2xpY2UoMSldID8/IG51bGxcbiAgLy8gICAgIC8vICAgICA6IG51bGxcbiAgLy8gICAgIC8vICAgLy8gY29uc29sZS5sb2coJ2lkJywgaWQpXG4gIC8vICAgICAvLyAgIC8vIHN3aXRjaCh0cnVlKSB7XG4gIC8vICAgICAvLyAgIC8vICAgY2FzZSBpZCA9PT0gJ2xvdWRhc2gnOlxuICAvLyAgICAgLy8gICAvLyAgICAgY29uc29sZS5sb2coJ2lkJywgaWQpXG4gIC8vICAgICAvLyAgIC8vICAgICByZXR1cm4gJ2x1ZGFzaCdcbiAgLy8gICAgIC8vICAgLy8gICBjYXNlIG5vcm1hbGl6ZShpZCkuZW5kc1dpdGgoJ2dlbmVyYXRvcnMvbmdpbngudWMudHMnKTpcbiAgLy8gICAgIC8vICAgLy8gICAgIHJldHVybiAnLi9hc2Rhc2Rhc2Rhc2QnXG4gIC8vICAgICAvLyAgIC8vICAgZGVmYXVsdDpcbiAgLy8gICAgIC8vICAgLy8gICAgIHJldHVybiBudWxsXG4gIC8vICAgICAvLyAgIC8vIH1cbiAgLy8gICAgIC8vIH0sXG4gIC8vICAgICAvLyBzb3VyY2VtYXA6IGZhbHNlLFxuICAvLyAgICAgLy8gc291cmNlbWFwOiB0cnVlLFxuICAvLyAgICAgLy8gcHJlc2VydmVNb2R1bGVzOiB0cnVlLFxuICAvLyAgICAgLy8gc291cmNlbWFwOiAnaW5saW5lJyxcbiAgLy8gICAgIC8vIGZvcm1hdDogJ2VzbScsXG4gIC8vICAgICAvLyBmb3JtYXQ6ICdjanMnLFxuICAvLyAgICAgLy8gZGlyOiAnZGlzdC9kaXInXG4gIC8vICAgfSxcbiAgLy8gICAvLyBkdHM6IGZhbHNlLFxuICAvLyAgIC8vIGR0czogdHJ1ZSxcbiAgLy8gICAvLyBkdHM0dWNtOiB7XG4gIC8vICAgLy8gICBpbmRleGR0czogdHJ1ZVxuICAvLyAgIC8vIH1cbiAgLy8gICAvLyBwbHVnaW5zOiBbXG4gIC8vICAgLy8gICB7XG4gIC8vICAgLy8gICAgIG5hbWU6ICd0ZXN0JyxcbiAgLy8gICAvLyAgICAgZ2VuZXJhdGVCdW5kbGUob3B0aW9ucywgYnVuZGxlKSB7XG4gIC8vICAgLy8gICAgICAgY29uc29sZS5sb2coJ2J1bmRsZScsIGJ1bmRsZSlcbiAgLy8gICAvLyAgICAgfSxcbiAgLy8gICAvLyAgIH1cbiAgLy8gICAvLyBdLFxuICAvLyB9KSxcbiAgLy8gZGVmaW5lVWNvZGVNb2R1bGVDb25maWcoe1xuICAvLyAgIGR0czogZmFsc2UsXG4gIC8vICAgaW5wdXQ6ICcuL3NyYy9sb3VkYXNoLnVjLnRzJyxcbiAgLy8gICBleHRlcm5hbDogaW50ZXJuYWwoJ1s6cmVsYXRpdmVzOl0nKSxcbiAgLy8gfSksXG4gIC8vIGRlZmluZVVjb2RlTW9kdWxlQ29uZmlnKHtcbiAgLy8gICBpbnB1dDogJy4vc3JjL2xvdWRhc2gudWMudHMnLFxuICAvLyAgIGV4dGVybmFsOiBpbnRlcm5hbCgnWzpyZWxhdGl2ZXM6XScpLFxuICAvLyAgIG91dHB1dDoge1xuICAvLyAgICAgZm9ybWF0OiAnZXNtJyxcbiAgLy8gICB9LFxuICAvLyAgIGR0czoge1xuICAvLyAgICAgZW1pdER0c09ubHk6IHRydWUsXG4gIC8vICAgICB0c2NvbmZpZzogJy4vdHNjb25maWcucGtnLmpzb24nLFxuICAvLyAgIH0sXG4gIC8vIH0pLFxuICAvLyBkZWZpbmVVY29kZUFwcENvbmZpZyh7XG4gIC8vICAgaW5wdXQ6ICcuL3NyYy93aXphcmQudHMnLFxuICAvLyAgIGV4dGVybmFsOiBpbnRlcm5hbChbXG4gIC8vICAgICAnWzpyZWxhdGl2ZXM6XScsXG4gIC8vICAgICAnIS4vZ2VuZXJhdG9ycy9uZ2lueC51Yy50cycsXG4gIC8vICAgXSksXG4gIC8vICAgLy8gdHJlZXNoYWtlOiB7XG4gIC8vICAgLy8gICAvLyAvLyDQrdGC0L4g0L7RgtC60LvRjtGH0LDQtdGCINCz0LXQvdC10YDQsNGG0LjRjiAjcmVnaW9uINCw0L3QvdC+0YLQsNGG0LjQuVxuICAvLyAgIC8vICAgbW9kdWxlU2lkZUVmZmVjdHM6IGZhbHNlLFxuICAvLyAgIC8vICAgLy8gLy8g0JXRgdC70Lgg0LjRgdC/0L7Qu9GM0LfRg9C10YLRgdGPINC/0L7RgdC70LXQtNC90Y/RjyDQstC10YDRgdC40Y8sINC/0YDQvtCy0LXRgNGMINGC0LDQutC20LUg0Y3RgtC+0YIg0YTQu9Cw0LM6XG4gIC8vICAgLy8gICBhbm5vdGF0aW9uczogZmFsc2UsXG4gIC8vICAgLy8gICBjb21tb25qczogdHJ1ZSxcbiAgLy8gICAvLyB9LFxuICAvLyAgIHBsdWdpbnM6IFtcbiAgLy8gICAgIHNoZWJhbmcoe1xuICAvLyAgICAgICBpbmNsdWRlOiAnLi9zcmMvd2l6YXJkLnRzJyxcbiAgLy8gICAgICAgcHJlc2VydmU6IGZhbHNlLFxuICAvLyAgICAgICBzaGViYW5nOiAnIyEvdXNyL2Jpbi9lbnYgdWNvZGUnXG4gIC8vICAgICB9KSxcbiAgLy8gICBdLFxuICAvLyB9KSxcbiAgLy8gZGVmaW5lVWNvZGVNb2R1bGVDb25maWcoe1xuICAvLyAgIGlucHV0OiAnLi9zcmMvZ2VuZXJhdG9ycy9uZ2lueC51Yy50cycsXG4gIC8vICAgZXh0ZXJuYWw6IGludGVybmFsKCdbOnJlbGF0aXZlczpdJyksXG4gIC8vICAgb3V0cHV0OiB7XG4gIC8vICAgICBkaXI6ICcuL2Rpc3QvZ2VuZXJhdG9ycycsXG4gIC8vICAgfSxcbiAgLy8gfSksXG5dKVxuIl0sIm1hcHBpbmdzIjoiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBLE1BQU0sNEJBQXdCO0FBQVEsTUFBQSw2QkFBQTtBQUFBLE1BQUEsb0NBQUE7QUFNdEMsOEJBQWUsYUFBYSxDQUMxQix5QkFBeUI7Q0FDdkIsT0FBTztDQUNQLFVBQVUsU0FBUyxDQUNqQixpQkFDQSw0QkFDRCxDQUFDO0NBZUgsQ0FBQyxFQUNGLG1DQUFtQztDQUNqQyxPQUFPO0NBQ1AsVUFBVSxTQUFTLGdCQUFnQjtDQUNuQyxRQUFRLEVBQ04sS0FBSyxxQkFDTjtDQUNGLENBQUMsQ0EySUgsQ0FBQSJ9
