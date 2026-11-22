/*
 * SPDX-License-Identifier: Apache-2.0
 * Copyright (c) 2026 AlexeyAndKartashov <alexey.and.kartashov@gmail.com>
 */

interface ISystem {
  // prettier-ignore
  packages: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemPackages>
  >

  // prettier-ignore
  services: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemServices>
  >

  // todo instanceName by serviceName
  // prettier-ignore
  serviceInstances: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemServiceInstances>
  >

  /** `/etc/hotplug.d/*` */
  // prettier-ignore
  hotplugSubsystems: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemHotplugSubsystems>
  >

  // prettier-ignore
  interfaces: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemInterfaces>
  >

  /** `/etc/config/*` */
  // prettier-ignore
  configs: import('@aak-core/types').LiteralUnion<
    import('@aak-core/types').ExplicitKeys<ISystemConfigs>
  >
}

/**
 * Interfaces for augmentation from dependent packages
 */

interface ISystemPackages {
  [k: string]: never
}

interface ISystemServices {
  [k: string]: never
}

interface ISystemServiceInstances {
  [k: string]: never
}

interface ISystemHotplugSubsystems {
  [k: string]: never
}

interface ISystemInterfaces {
  [k: string]: never
}

interface ISystemConfigs {
  [k: string]: never
}
