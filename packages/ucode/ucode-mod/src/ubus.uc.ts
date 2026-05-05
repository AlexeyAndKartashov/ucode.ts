/// <reference types="@types-ucode/ucode-mod-ubus" preserve="true" />
import { errorCleanify } from './utils/errorCleanify.uc.ts'

import ubus = require('ubus')

/**
 * # Ubus
 *
 * The ubus module allows ucode template scripts to enumerate and invoke ubus procedures.
 *
 * {@link https://github.com/openwrt/openwrt/blob/openwrt-24.10/package/utils/ucode/Makefile#L171-L173 package}
 *
 * {@link https://github.com/jow-/ucode/blob/61679aa81ba0fe8f035d8a6ff1cbc3e129e1cf61/lib/ubus.c source}
 *
 */
const wrapped = errorCleanify(ubus, 'ubus')

export default wrapped
export { wrapped as ubus }
