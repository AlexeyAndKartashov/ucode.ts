/// <reference types="@types-ucode/ucode-mod-fs" />
import { error } from 'fs'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorFs: false
//   }
// }

export const flatryFs = createFlatry(error)
