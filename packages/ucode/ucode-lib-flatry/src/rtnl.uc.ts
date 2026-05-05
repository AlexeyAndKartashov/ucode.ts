/// <reference types="@types-ucode/ucode-mod-rtnl" />
import { error } from 'resolv'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorRtnl: false
//   }
// }

export const flatryRtnl = createFlatry(error)
