/// <reference types="@types-ucode/ucode-mod-uci" />
import { error } from 'uci'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorUci: false
//   }
// }

export const flatryUci = createFlatry(error)
