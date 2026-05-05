/// <reference types="@types-ucode/ucode-mod-socket" />
import { error } from 'socket'
import { createFlatry } from './createFlatry.uc.ts'

// declare global {
//   interface IUcodeFeatures {
//     mayBeOnErrorSocket: false
//   }
// }

export const flatrySocket = createFlatry(error)
