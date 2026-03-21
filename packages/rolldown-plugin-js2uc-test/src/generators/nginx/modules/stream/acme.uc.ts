/** @link https://angie.software/angie/docs/configuration/modules/stream/stream_acme/ */

import type { CtxSpec } from '../../render.uc.ts'
import type { NginxMultiline, TNginxValue } from '../../types.d.ts'

export type TStreamCtxAcmeVars =
  | `acme_cert_${string}` // TAcmeClientNameExample
  | `acme_cert_key_${string}` // TAcmeClientNameExample

/// `server` ctx

// prettier-ignore
export type TStreamServerCtxAcme = {
  acme?: NginxMultiline<TNginxValue<'<name>' | 'rsa' | 'ecdsa'>>
}

export const streamServerCtxAcme: CtxSpec<TStreamServerCtxAcme> = {}
