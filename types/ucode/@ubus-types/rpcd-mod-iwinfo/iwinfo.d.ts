import type { UbusMethod } from 'ubus'
import type { Maybe, WholeObjectOrNothing } from 'ucode-tsutils'

/**
 * https://git.openwrt.org/?p=project/rpcd.git;a=blob;f=iwinfo.c;h=ff0f38b7face5fb66cea0cad73542de2a5ab2315;hb=HEAD
 */

declare global {
  interface IUbusMethods {
    iwinfo: {
      devices: UbusMethod<
        null,
        {
          devices: string[]
        }
      >

      info: UbusMethod<
        IUbusMethodIwinfoDeviceArg,
        {
          phy: string
          ssid: string
          bssid: string
          country: string
          mode: string
          channel: number
          center_chan1: number
          center_chan2: number
          frequency: number
          frequency_offset: number
          txpower: number
          txpower_offset: number
          quality: number
          quality_max: number
          signal: number
          noise: number
          bitrate: number
          encryption?: TIwinfoEncription
          htmodes?: IWINFO_HTMODE_NAMES[]
          hwmodes?: IWINFO_80211_NAMES[]
          hwmodes_text?: string
        } & (
          | { hwmode?: 'ad' }
          | {
              hwmode?: Exclude<IWINFO_80211_NAMES, 'ad'> | 'unknown'
              htmode?: IWINFO_HTMODE_NAMES | 'unknown'
            }
        ) & {
            hardware: IIwinfoHardware
          }
      >

      scan: UbusMethod<
        IUbusMethodIwinfoDeviceArg,
        {
          results: Array<{
            ssid?: string
            bssid: string
            mode: IWINFO_OPMODE_NAMES
            band?: IWINFO_BAND_GHZ
            channel: number
            mhz: number
            signal: number
            quality: number
            quality_max: number
            ht_operation?: {
              primary_channel: number
              secondary_channel_offset: HT_SECONDARY_OFFSET
              channel_width: HT_CHAN_WIDTH
            }
            vht_operation?: {
              channel_width: VHT_CHAN_WIDTH
              center_freq_1: number
              center_freq_2: number
            }

            encryption: TIwinfoEncription
          }>
        }
      >

      assoclist:
        | UbusMethod<IUbusMethodIwinfoDeviceArg & { mac?: undefined }, TIwinfoAssoclistRes>
        | UbusMethod<
            IUbusMethodIwinfoDeviceArg & { mac: string },
            {
              results: TIwinfoAssoclistRes[]
            }
          >

      // freqlist: UbusMethod<
      //   IUbusMethodIwinfoDeviceArg,
      //   {
      //     results: Array<{
      //       band?: IWINFO_BAND_GHZ
      //       channel: number
      //       mhz: number
      //       restricted: number
      //       flags: IWINFO_FREQ_FLAG_NAMES[]
      //       active?: boolean
      //     }>
      //   }
      // >

      // txpowerlist: UbusMethod<
      //   IUbusMethodIwinfoDeviceArg,
      //   {
      //     results: Array<{
      //       dbm: number
      //       mw: number
      //       active?: boolean
      //     }>
      //   }
      // >

      // countrylist: UbusMethod<
      //   IUbusMethodIwinfoDeviceArg,
      //   {
      //     results: Array<{
      //       code: string
      //       country: string
      //       iso3166: string
      //       active?: boolean
      //     }>
      //   }
      // >

      // survey: UbusMethod<
      //   IUbusMethodIwinfoDeviceArg,
      //   {
      //     results: Array<{
      //       mhz: number
      //       noise: number
      //       /** uint64 */
      //       active_time: number
      //       /** uint64 */
      //       busy_time: number
      //       /** uint64 */
      //       busy_time_ext: number
      //       /** uint64 */
      //       rx_time: number
      //       /** uint64 */
      //       tx_time: number
      //     }>
      //   }
      // >

      // phyname: UbusMethod<
      //   {
      //     section: string
      //   },
      //   Maybe<{
      //     phyname: string
      //   }>
      // >
    }
  }
}

type IUbusMethodIwinfoDeviceArg = {
  device: string
}

export type TIwinfoEncription =
  | {
      enabled: false
    }
  | ({
      enabled: true
      ciphers: IWINFO_CIPHER_NAMES[]
    } & (
      | {
          wep: IWINFO_AUTH_NAMES[]
        }
      | {
          wpa: number[]
          authentication: IWINFO_KMGMT_NAMES[]
        }
    ))

export interface IIwinfoHardware {
  id?: [vendor_id: number, device_id: number, subsystem_vendor_id: number, subsystem_device_id: number]
  name?: string
}

type TIwinfoAssoclistRes = {
  mac: string
  signal: number
  signal_avg: number
  noise: number
  inactive: number
  connected_time: number
  thr: number
  authorized: boolean
  authenticated: boolean
  preamble: string
  wme: boolean
  mfp: boolean
  tdls: boolean

  /** uint16 */
  'mesh llid': number
  /** uint16 */
  'mesh plid': number
  'mesh plink': string
  'mesh local PS': string
  'mesh peer PS': string
  'mesh non-peer PS': string

  rx: {
    /** uint64 */
    drop_misc: number
    packets: number
    /** uint64 */
    bytes: number
  } & TIwinfoRateInfo
  tx: {
    failed: number
    retries: number
    packets: number
    /** uint64 */
    bytes: number
  } & TIwinfoRateInfo
}

type TIwinfoRateInfo = {
  ht: boolean
  vht: boolean
  he: boolean
  eht: boolean
  mhz: number
  rate: number
} & WholeObjectOrNothing<
  | {
      mcs: number
      '40mhz': boolean
      short_gi: boolean
    }
  | {
      mcs: number
      nss: number
      short_gi: boolean
    }
  | {
      mcs: number
      nss: number
      hi_gi: number
      hidcm: number
    }
  | {
      mcs: number
      nss: number
      eht_gi: number
    }
>

export type IWINFO_80211_NAMES = 'a' | 'b' | 'g' | 'n' | 'ac' | 'ad' | 'ax' | 'be'

export type IWINFO_BAND_NAMES = '2.4 GHz' | '5 GHz' | '6 GHz' | '60 GHz'

export type IWINFO_CIPHER_NAMES =
  | 'NONE'
  | 'WEP-40'
  | 'TKIP'
  | 'WRAP'
  | 'CCMP'
  | 'WEP-104'
  | 'AES-OCB'
  | 'CKIP'
  | 'GCMP'
  | 'CCMP-256'
  | 'GCMP-256'

export type IWINFO_KMGMT_NAMES = 'NONE' | '802.1X' | 'PSK' | 'SAE' | 'OWE'

export type IWINFO_AUTH_NAMES = 'OPEN' | 'SHARED'

export type IWINFO_OPMODE_NAMES =
  | 'Unknown'
  | 'Master'
  | 'Ad-Hoc'
  | 'Client'
  | 'Monitor'
  | 'Master (VLAN)'
  | 'WDS'
  | 'Mesh Point'
  | 'P2P Client'
  | 'P2P Go'

export type IWINFO_HTMODE_NAMES =
  | 'HT20'
  | 'HT40'
  | 'VHT20'
  | 'VHT40'
  | 'VHT80'
  | 'VHT80+80'
  | 'VHT160'
  | 'NOHT'
  | 'HE20'
  | 'HE40'
  | 'HE80'
  | 'HE80+80'
  | 'HE160'
  | 'EHT20'
  | 'EHT40'
  | 'EHT80'
  | 'EHT80+80'
  | 'EHT160'
  | 'EHT320'

export type IWINFO_FREQ_FLAG_NAMES =
  | 'NO_10MHZ'
  | 'NO_20MHZ'
  | 'NO_HT40+'
  | 'NO_HT40-'
  | 'NO_80MHZ'
  | 'NO_160MHZ'
  | 'NO_HE'
  | 'NO_IR'
  | 'INDOOR_ONLY'

type IWINFO_BAND_24 = 2 // `2` - it's not mistake
type IWINFO_BAND_5 = 5
type IWINFO_BAND_6 = 6
type IWINFO_BAND_60 = 60
export type IWINFO_BAND_GHZ = IWINFO_BAND_24 | IWINFO_BAND_5 | IWINFO_BAND_6 | IWINFO_BAND_60

export type HT_SECONDARY_OFFSET = 'no secondary' | 'above' | '[reserved!]' | 'below'

export type HT_CHAN_WIDTH = 20 | 2040

export type VHT_CHAN_WIDTH =
  | 40 /* 40 MHz or lower (refer to ht to a more precise width) */
  | 80 /* 80 MHz */
  | 160 /* 160 MHz */
  | 8080 /* 80+80 MHz */
