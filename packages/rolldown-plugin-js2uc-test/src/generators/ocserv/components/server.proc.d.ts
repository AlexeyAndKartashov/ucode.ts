import type { TOcservFeatures, TValue, TValueBoolean, TValueNumeric } from '../types.d.ts'

// prettier-ignore
export type TOcservConfigServerProc<F extends Pick<TOcservFeatures, 'HAVE_LIBSECCOMP'>> =
  & TOcservConfigServerProcBase
  & (F['HAVE_LIBSECCOMP'] extends true ? {
    /**
     * Whether to enable seccomp/Linux namespaces worker isolation. That restricts the number of
     * system calls allowed to a worker process, in order to reduce damage from a
     * bug in the worker process. It is available on Linux systems at a performance cost.
     * The performance cost is roughly 2% overhead at transfer time (tested on a Linux 3.17.8).
     * Note however, that process isolation is restricted to the specific libc versions
     * the isolation was tested at. If you get random failures on worker processes, try
     * disabling that option and report the failures you, along with system and debugging
     * information at: https://gitlab.com/openconnect/ocserv/issues
     */
    isolate_workers?: TValueBoolean
  } : {})

export type TOcservConfigServerProcBase = {
  /**
   * Socket file used for server IPC (worker-main), will be appended with `.PID`.
   * It must be accessible within the chroot environment (if any), so it is best
   * specified relatively to the chroot directory.
   */
  socket_file: TValue<'/var/run/ocserv-socket'>
  /**
   * Socket file used for IPC with `occtl`. You only need to set that,
   * if you use more than a single server.
   */
  occtl_socket_file?: TValue<'/var/run/occtl.socket'>
  /**
   * The user the worker processes will be run as. This should be a dedicated
   * unprivileged user (e.g., 'ocserv') and no other services should run as this
   * user.
   */
  run_as_user?: TValue<'nobody'>
  /**
   * @see `run_as_user``
   */
  run_as_group?: TValue<'daemon'>
  /**
   * The default server directory. Does not require any devices present.
   */
  chroot_dir?: TValue<'/var/lib/ocserv'>
  /**
   * The number of sub-processes to use for the security module (authentication)
   * processes. Typically this should not be set as the number of processes
   * is determined automatically by the initially set maximum number of clients.
   */
  sec_mod_scale?: TValueNumeric<4>
  /**
   * UTMP
   *
   * Register the connected clients to utmp. This will allow viewing
   * the connected clients using the command 'who'.
   *
   * @default true
   */
  use_utmp?: TValueBoolean
  /**
   * Whether to enable support for the `occtl` tool (i.e., either through D-BUS,
   * or via a unix socket).
   */
  use_occtl?: TValueBoolean
  /**
   * Stats reset time. The period of time statistics kept by main/sec-mod
   * processes will be reset. These are the statistics shown by cmd
   * `occtl show stats`. For daily: `86400`, weekly: `604800`
   * This is unrelated to `stats-report-time`.
   *
   * @default 604800 (= `60 * 60 * 24 * 7`)
   */
  server_stats_reset_time?: TValueNumeric<604800>
  /**
   * To enable load-balancer connection draining, set `server-drain-ms` to a value
   * higher than your load-balancer health probe interval.
   */
  server_drain_ms?: TValueNumeric<15000>
}

export type TOcservConfigVhostServerProc = {
  /**
   * PID file.
   *
   * It can be overridden in the command line.
   */
  pid_file?: TValue<'/var/run/ocserv.pid'>
  /**
   * Log Level.
   *
   * Ocserv sends the logging messages to standard error
   * as well as the system log. The log level can be overridden in the
   * command line with the `-d` option. All messages at the configured
   * level and lower will be displayed.
   *
   * Supported levels (default `0`):
   *   - `0` default (Same as info)
   *   - `1` basic
   *   - `2` info
   *   - `3` debug
   *   - `4` http
   *   - `8` sensitive
   *   - `9` TLS
   *
   * @default 2
   */
  log_level?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
  debug_no_secmod_stats?: TValueBoolean
  /**
   * Stats report time. The number of seconds after which each
   * worker process will report its usage statistics (number of
   * bytes transferred etc). This is useful when accounting like
   * radius is in use.
   */
  stats_report_time?: TValueNumeric<360>
  /**
   * Set the VPN worker process into a specific cgroup. This is Linux
   * specific and can be set per user/group or globally.
   *
   * Don't work on modern linux-systems with cgroups v2.
   */
  cgroup?: TValue<'cpuset,cpu:test' | 'controller1,controller2,controller3:cgroup_name'>
}
