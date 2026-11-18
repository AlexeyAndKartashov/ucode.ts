export type Json<RO extends boolean = false> =
  | null
  | string
  | number
  | boolean
  | (RO extends true ? Readonly<{ [k: string | number]: Json }> : { [k: string | number]: Json })
  | (RO extends true ? readonly Json[] : Json[])
