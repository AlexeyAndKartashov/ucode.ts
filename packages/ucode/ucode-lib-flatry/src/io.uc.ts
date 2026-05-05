// todo /// <reference types="@types-ucode/ucode-mod-io" />
import { error } from 'io'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorIo: false
//   }
// }

export const flatryIo = createFlatry(error)
