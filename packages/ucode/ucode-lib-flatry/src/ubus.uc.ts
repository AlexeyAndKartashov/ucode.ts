/// <reference types="@types-ucode/ucode-mod-ubus" />
import { error } from 'ubus'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorUbus: false
//   }
// }

export const flatryUbus = createFlatry(error)
