/// <reference types="@types-ucode/ucode-mod-resolv" />
import { error } from 'resolv'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorResolv: false
//   }
// }

export const flatryResolv = createFlatry(error)
