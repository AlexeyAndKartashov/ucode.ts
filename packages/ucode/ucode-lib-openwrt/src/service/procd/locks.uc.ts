import { type IFsFile, open } from 'fs'
import { isNonNullable } from 'ucode-lib-loudash'
import { getInstRoot } from '../../functions.uc.ts'

declare global {
  interface IGLobal {
    procdLocks: Record<string, IFsFile>
  }
}

global.procdLocks = {}

export function procdIsLocked(serviceName: ISystem['services']): boolean {
  return isNonNullable(global.procdLocks[serviceName]?.fileno())
}

export function procdUnlock(serviceName: ISystem['services']): true {
  global.procdLocks[serviceName]?.close()
  delete global.procdLocks[serviceName]
  return true
}

// procd_lock() {
// 	local basescript=$(readlink "$initscript")
// 	local service_name="$(basename ${basescript:-$initscript})"

// 	flock -n 1000 &> /dev/null
// 	if [ "$?" != "0" ]; then
// 		exec 1000>"$IPKG_INSTROOT/var/lock/procd_${service_name}.lock"
// 		flock 1000
// 		if [ "$?" != "0" ]; then
// 			logger "warning: procd flock for $service_name failed"
// 		fi
// 	fi
// }
export function procdLock(serviceName: ISystem['services']): boolean {
  if (procdIsLocked(serviceName)) {
    return true
  }

  const IPKG_INSTROOT = getInstRoot()

  const lockPath = `${IPKG_INSTROOT}/var/lock/procd_${serviceName}.lock`
  const lockFile = open(lockPath, 'w')

  if (!lockFile) {
    system(`logger -t procd "warning: flock for ${serviceName} failed"`)
    return false
  }

  if (!lockFile.lock('n')) {
    if (!lockFile.lock()) {
      system(`logger -t procd "warning: flock for ${serviceName} failed"`)
      lockFile.close()
      return false
    }
  }

  // save to global for prevent gc
  global.procdLocks[serviceName] = lockFile
  return true
}
