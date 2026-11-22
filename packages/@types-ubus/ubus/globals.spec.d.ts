/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */
/// <reference path="globals.d.ts" />
import type { TUnknownObject } from '@aak-core/types'
import type { IUbusHandlerDecl } from './types'

// validation methods and notifications declarations
type IUbusSchema<T> = {
  [K in keyof T]: {
    [M in keyof T[K]]: IUbusHandlerDecl
  }
}
type TestIUbusSchema<T extends IUbusSchema<T>> = T

type TestUbusMethods = TestIUbusSchema<IUbusMethods>
type TestUbusNotifications = TestIUbusSchema<IUbusNotifications>

// validation events declarations
type IUbusEventsSchema<T> = {
  [K in keyof T]: TUnknownObject
}
type TestIUbusEventsSchema<T extends IUbusEventsSchema<T>> = T

type TestIUbusEvents = TestIUbusEventsSchema<IUbusEvents>
