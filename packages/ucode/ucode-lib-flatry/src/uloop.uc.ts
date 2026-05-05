/// <reference types="@types-ucode/ucode-mod-uloop" />
import { error } from 'uloop'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorUloop: false
//   }
// }

export const flatryUloop = createFlatry(error)
