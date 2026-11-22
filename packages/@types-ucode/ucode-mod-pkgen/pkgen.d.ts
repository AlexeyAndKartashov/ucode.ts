/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

/// <reference types="@types-ucode/ucode" />

/**
 * `ucode-mod-pkgen`
 *
 * https://github.com/openwrt/openwrt/blob/9736d42141289455eb47b6088800fd384ab732be/package/utils/ucode-mod-pkgen/Makefile#L3
 *
 * The pkgen module provides functionality for generating cryptographic keys and (self-)signed certificates. It supports exporting PEM/DER format files, as well as PKCS#12 bundle for client cert/key pairs with CA.
 */
declare module 'pkgen' {
  import type { Maybe, PartialNullableDeep } from '@ucode-ts/types'

  export function load_key(key: string, pub?: Maybe<boolean>, passwd?: Maybe<boolean>): Maybe<IMbedtlsPk>

  /**
   * @param {string} cert The buffer holding the certificate data in PEM or DER format.
   *                      For certificates in PEM encoding, this may be a concatenation
   *                      of multiple certificates; for DER encoding, the buffer must
   *                      comprise exactly one certificate.
   */
  export function cert_info(cert: string): Maybe<
    Array<{
      version: number
      issuer: string
      subject: string
      valid_from: string
      valid_to: string
      serial: string
    }>
  >

  export function generate_key(params: { type: 'rsa' | 'ec' }): Maybe<IMbedtlsPk>

  type TKeyUsage =
    | 'digital_signature' // MBEDTLS_X509_KU_DIGITAL_SIGNATURE
    | 'non_repudiation' // MBEDTLS_X509_KU_NON_REPUDIATION
    | 'key_encipherment' // MBEDTLS_X509_KU_KEY_ENCIPHERMENT
    | 'data_encipherment' // MBEDTLS_X509_KU_DATA_ENCIPHERMENT
    | 'key_agreement' // MBEDTLS_X509_KU_KEY_AGREEMENT
    | 'key_cert_sign' // MBEDTLS_X509_KU_KEY_CERT_SIGN
    | 'crl_sign' // MBEDTLS_X509_KU_CRL_SIGN

  export function generate_cert(
    params: PartialNullableDeep<
      (
        | {
            ca: true
            /**
             * `max_pathlen >= 0`
             * @default
             * -1 (unlimited)
             */
            max_pathlen?: number
          }
        | {
            ca?: false | null
            max_pathlen?: undefined
          }
      ) & {
        /**
         * `0 <= version <= 3`
         * @default 3
         */
        version?: number
        /**
         * `serial >= 0`
         * @default 1
         */
        serial?: number
        subject_name: string
        subject_key: IMbedtlsPk
        issuer_name: string
        issuer_key: IMbedtlsPk
        validity: [string, string]
        key_usage?: TKeyUsage[]
      }
    >,
  ): Maybe<IMbedtlsCrt>

  type START_TAG = '-----BEGIN CERTIFICATE-----'
  type END_TAG = '-----END CERTIFICATE-----'
  export type TPkcs12Cert = `${START_TAG}\n${string}\n${END_TAG}`

  export function generate_pkcs12(
    params: PartialNullableDeep<{
      legacy?: boolean
      password: string
      key: IMbedtlsPk
      /** non-CA cert */
      cert: TPkcs12Cert
      /** Additional CA certificates */
      extra?: TPkcs12Cert[]
    }>,
  ): Maybe<string>

  export function errno(): number

  export function error(): string

  interface IMbedtlsPk {
    pem(pub?: Maybe<boolean>): Maybe<string>
    der(pub?: Maybe<boolean>): Maybe<string>
  }

  interface IMbedtlsCrt {
    pem(): Maybe<string>
    der(): Maybe<string>
  }
}
