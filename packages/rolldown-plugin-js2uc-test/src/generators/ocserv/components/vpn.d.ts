import type { TOcservFeatures, Multiline, TValue, TValueBoolean, TValueNumeric } from '../types.d.ts'
import type { TOcservConfigVhostVpnNet, TOcservConfigVpnNet } from './vpn.net.d.ts'

export type * from './vpn.net.d.ts'

// prettier-ignore
export type TOcservConfigVpn<F extends Pick<TOcservFeatures, 'ENABLE_COMPRESSION' | 'HAVE_LZ4'>> =
  & TOcservConfigVpnNet
  & (F['ENABLE_COMPRESSION'] extends true ? {
    compression_algo_priority?: Multiline<TOcservCompressionAlgoPriority<F>>
  } : {})

// prettier-ignore
export type TOcservConfigVhostVpn<F extends Pick<TOcservFeatures, 'ENABLE_COMPRESSION'>> =
  & TOcservConfigVhostVpnNet
  & (F['ENABLE_COMPRESSION'] extends true ? {
    /**
     * Uncomment this to enable compression negotiation (LZS, LZ4).
     * To increase security it is recommended to keep it disabled;
     * see https://ocserv.openconnect-vpn.net/technical.html for rationale.
     */
    compression?: TValueBoolean
    /**
     * Set the minimum size under which a packet will not be compressed.
     * That is to allow low-latency for VoIP packets. The default size
     * is 256 bytes. Modify it if the clients typically use compression
     * as well of VoIP with codecs that exceed the default value.
     *
     * @default 256
     */
    no_compress_limit?: TValueNumeric<256>
  } : {})

// prettier-ignore
export type TOcservCompressionAlgoPriority<F extends Pick<TOcservFeatures, 'HAVE_LZ4'>> =
  | TOcservCompAlgoPrioLzs
  | (F['HAVE_LZ4'] extends true ? TOcservCompAlgoPrioLz4 : never)

type TOcservCompAlgoLzsName = 'lzs'
type TOcservCompAlgoPrioLzs =
  | TValue<`${TOcservCompAlgoLzsName}:80`, `${TOcservCompAlgoLzsName}:${number}`>
  | {
      name: TOcservCompAlgoLzsName
      /** @default 80 */
      prio: TValueNumeric<80>
    }

type TOcservCompAlgoLz4Name = 'oc-lz4'
type TOcservCompAlgoPrioLz4 =
  | TValue<`${TOcservCompAlgoLz4Name}:90`, `${TOcservCompAlgoLz4Name}:${number}`>
  | {
      name: TOcservCompAlgoLz4Name
      /** @default 90 */
      prio: TValueNumeric<90>
    }
