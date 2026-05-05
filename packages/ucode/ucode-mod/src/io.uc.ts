// todo /// <reference types="@types-ucode/ucode-mod-io" preserve="true" />
import { errorCleanify } from './utils/errorCleanify.uc.ts'

import io = require('io')

const wrapped = errorCleanify(io, 'io')

export default wrapped
export { wrapped as io }
