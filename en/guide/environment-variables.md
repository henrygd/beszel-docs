# Environment Variables

List values should be comma separated with no spaces. For example: `SENSORS=sensor_1,sensor_2`.

## Hub

Environment variables may optionally be prefixed with `BESZEL_HUB_`.

| Name                    | Default | Description                                                                                                                                 |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENT_LISTEN`          | unset   | Port or `host:port` for an additional listener that only serves the agent connection endpoint. See [below](#agent-listen).                  |
| `APP_URL`               | unset   | URL of the hub, used for links in emails and notifications. Must set if [serving at a subpath](./reverse-proxy).                            |
| `AUTO_LOGIN`            | unset   | Email address of a user to automatically authenticate.                                                                                      |
| `CHECK_UPDATES`         | false   | Allow the hub to check for updates and show a notification.                                                                                 |
| `CONTAINER_DETAILS`     | true    | Allow viewing container details (inspect, logs) in the web UI.                                                                              |
| `CSP`                   | unset   | Adds a [Content-Security-Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy) header with this value. |
| `DISABLE_PASSWORD_AUTH` | false   | Disables password authentication.                                                                                                           |
| `DISABLE_SSH`           | false   | Disables SSH connections from the hub to agents. Agents must connect via WebSocket.                                                         |
| `HEARTBEAT_INTERVAL`    | `60`    | Seconds between heartbeat pings. Has no effect if `HEARTBEAT_URL` is unset.                                                                 |
| `HEARTBEAT_METHOD`      | `POST`  | HTTP method for heartbeat pings. Valid values: `GET`, `POST`, `HEAD`.                                                                        |
| `HEARTBEAT_URL`         | unset   | External URL to ping periodically. Enables [heartbeat monitoring](#heartbeat-monitoring). Feature is disabled if empty.                      |
| `MCP`                   | false   | Enables the [MCP server](./mcp) at `/mcp` for AI assistants.                                                                                 |
| `MFA_OTP`               | false   | Enables OTP authentication for users and/or superusers.                                                                                     |
| `OAUTH_DEFAULT_USER_ROLE` | `user` | Role assigned to new users created through OAuth2 / OIDC. Valid values: `user`, `readonly`. |
| `OAUTH_DISABLE_POPUP`   | false   | Disables the OAuth2 popup window. Useful when OAuth is used behind a reverse proxy or in embedded browser environments.                      |
| `SHARE_ALL_SYSTEMS`     | false   | Allows access to all systems by all users. Users can also edit or delete any system unless they are assigned the `readonly` role.            |
| `SYNC_SYSTEM_NAMES`     | false   | Set to `true` to update system display names from agent hostnames when agents connect.                                                      |
| `TRUSTED_AUTH_HEADER`   | unset   | Trusted header for forwarded authentication.                                                                                                |
| `TRUSTED_PROXY_IPS`     | unset   | Comma-separated IPs or CIDR ranges. When set, `TRUSTED_AUTH_HEADER` is only honored on requests from these addresses.                       |
| `USER_CREATION`         | false   | Enables automatic user creation for OAuth2 / OIDC.                                                                                          |
| `USER_EMAIL`            | unset   | Create first user with this email. The user is given the admin role (new installs only).                                                 |
| `USER_PASSWORD`         | unset   | Create first user with this password.                                                                                                       |

### `AGENT_LISTEN`

By default agents connect to the same port as the web UI. Set `AGENT_LISTEN` to have the hub also listen on a separate port that serves only the agent WebSocket endpoint (`/api/beszel/agent-connect`). Every other path returns 404, so the web UI and API are not reachable through this port. Authentication of agents (token, fingerprint, SSH key) is the same as on the main port.

The value is a port (`AGENT_LISTEN=8091`, listens on all interfaces) or a `host:port` pair (`AGENT_LISTEN=127.0.0.1:8091`, `AGENT_LISTEN=[::1]:8091`). The hub exits at startup if the value is invalid or the port can't be bound.

This is useful when the web UI is behind a reverse proxy that handles authentication (for example with `TRUSTED_AUTH_HEADER`) and you don't want to expose the main port. Bind the main port to localhost with `--http=127.0.0.1:8090` (or restrict it with a firewall), reach it through your proxy, and point agents' `HUB_URL` at the agent port, e.g. `HUB_URL=http://hub.example.com:8091`.

When running in Docker, remember to publish the agent port (`8091:8091`).

### `AUTO_LOGIN`

Don't set this unless you want to completely bypass authentication and use only one user account.

### `DISABLE_PASSWORD_AUTH`

This does not disable authentication entirely. It disables password login if you want to use OAuth instead.

### `DISABLE_SSH`

By default, the hub tries to reach an agent over SSH whenever that agent has no active WebSocket connection. Set `DISABLE_SSH=true` to turn this off. A disconnected system is marked as down, and the hub waits for the agent to reconnect via WebSocket instead of repeatedly dialing it.

This is useful if all of your agents connect via WebSocket, especially if some are regularly powered off. Agents need `HUB_URL` and `TOKEN` set to connect to the hub.

This is separate from the agent's [`DISABLE_SSH`](#agent) variable, which disables the agent's SSH server.

### `MFA_OTP`

If `true`, multi-factor authentication (MFA) via email one-time password (OTP) will be enabled for users and superusers. If set to `superusers`, only superusers will be required to use OTP (when logging into PocketBase).

Do not enable this unless you've configured an SMTP server.

### `SHARE_ALL_SYSTEMS`

If true, systems will be visible to all users. Users can also edit or delete any system unless they are assigned the `readonly` role.

### `SYNC_SYSTEM_NAMES`

Set `SYNC_SYSTEM_NAMES=true` on the hub to keep system display names in sync with the hostnames reported by their agents. The hub fetches system details once per agent connection and replaces any custom display name with the reported hostname. The agent reads its hostname at startup, so restart the agent after changing its hostname.

### `OAUTH_DEFAULT_USER_ROLE`

Sets the role assigned to new users created through OAuth2 / OIDC when [`USER_CREATION`](./oauth#automatic-user-creation) is enabled. Valid values are `user` (default) and `readonly`. Any other value, including `admin`, falls back to `user` and logs a warning.

This only applies when a user is first created. It does not change the role of existing users, and roles set by an administrator are kept on later OAuth logins.

### `OAUTH_DISABLE_POPUP`

When set to `true`, the OAuth2 login flow opens in the same window instead of a popup. Set this if your reverse proxy or browser environment blocks popup windows.

The redirect flow requires users to register their app's base URL (e.g., `https://beszel.example.com/`) as an additional OAuth redirect URI in their provider settings, alongside the existing `{url}/api/oauth2-redirect` entry.

### Heartbeat monitoring

If set via environment variables, these values take precedence and the settings page becomes read-only.

When `HEARTBEAT_URL` is set, Beszel sends a periodic outbound ping to the specified URL (e.g., a [Healthchecks.io](https://healthchecks.io), [BetterStack](https://betterstack.com), or [Uptime Kuma](https://github.com/louislam/uptime-kuma) endpoint). This lets you monitor the health of your Beszel instance itself using a dead man's switch approach — if pings stop arriving, the external service alerts you.

When using the default `POST` method, Beszel sends a JSON payload with a summary of the current state:

```json
{
  "status": "error",
  "timestamp": "2026-02-20T14:30:00Z",
  "msg": "1 system(s) down: Production-DB",
  "systems": {
    "total": 5,
    "up": 3,
    "down": 1,
    "paused": 1,
    "pending": 0
  },
  "down_systems": [
    {
      "id": "abc123def456",
      "name": "Production DB",
      "host": "db.example.com"
    }
  ],
  "triggered_alerts": [
    {
      "system_id": "xyz789ghi012",
      "system_name": "Web Server 01",
      "alert_name": "CPU",
      "threshold": 80
    }
  ],
  "beszel_version": "0.18.4"
}
```

Use `GET` or `HEAD` for services that only require a simple ping request without a body.

### `TRUSTED_AUTH_HEADER`

Don't set this unless you are implementing your own authentication and want to bypass the built-in authentication. The specified header should include the authenticated user's email.

For example, when using Cloudflare Access you might set `TRUSTED_AUTH_HEADER=Cf-Access-Authenticated-User-Email` because Cloudflare uses that header to provide the user email.

### `TRUSTED_PROXY_IPS`

By default the hub honors `TRUSTED_AUTH_HEADER` on every request, wherever it comes from. If the hub can be reached without going through your reverse proxy, anyone who can reach it directly can set the header themselves.

Set `TRUSTED_PROXY_IPS` to the addresses your proxy connects from, as a comma-separated list of IPs or CIDR ranges. The header is then ignored on requests from any other address, which fall through to the normal login. For example, `TRUSTED_PROXY_IPS=172.18.0.5` for a proxy container with a fixed address, or `TRUSTED_PROXY_IPS=10.0.0.0/8,fd00::/8` for private ranges.

The check uses the address the connection comes from, not `X-Forwarded-For`, so list the proxy itself. Entries that are not a valid IP or CIDR range are skipped with a warning in the hub's console output. If none of the entries are valid, the header is not trusted from anywhere.

## Agent

Environment variables may optionally be prefixed with `BESZEL_AGENT_`.

`Since` shows the first Beszel release where the variable is mentioned in the public release notes.

| Name                      | Default | Description                                                                                          | Since |
| ------------------------- | ------- | ---------------------------------------------------------------------------------------------------- | ----- |
| `ALL_PROXY`               | unset   | SOCKS5 proxy for the agent's outbound WebSocket connection to the hub. | - |
| `CA_CERT_FILE`            | unset   | Set to a PEM certificate file if hub uses private or self-signed CA.                                 | 0.19.0 |
| `CONTAINER_NAME_LABEL`    | unset   | Name containers using a Docker label or label template. See [`CONTAINER_NAME_LABEL`](#container-name-label). | 0.21.1 |
| `DATA_DIR`                | unset   | Persistent data directory.                                                                           | - |
| `DISABLE_SSH`             | false   | Disable the SSH server completely (WebSocket connection only).                                       | 0.18.4 |
| `DISK_USAGE_CACHE`        | unset   | Provide a duration like `5m` or `1h` to cache usage of extra disks and avoid waking them to recheck. | 0.17.0 |
| `DOCKER_HOST`             | unset   | Overrides the Docker host (docker.sock).                                                             | - |
| `DOCKER_IMAGE_CHECK`      | true    | Check container images for available updates. Set to `false` to disable registry requests.           | - |
| `DOCKER_STOPPED_CONTAINERS` | false | Also report stopped, exited, and paused containers. See [`DOCKER_STOPPED_CONTAINERS`](#docker-stopped-containers). | 0.22.0 |
| `DOCKER_TIMEOUT`          | `2100ms`| Overrides the Docker API call timeout. Accepts Go duration format (e.g. `5s`, `2100ms`).            | - |
| `EXCLUDE_CONTAINERS`      | unset   | Exclude containers from being monitored.                                                             | 0.15.3 |
| `EXCLUDE_SMART`           | unset   | Exclude S.M.A.R.T. devices from being monitored.                                                     | 0.16.0 |
| `EXIT_ON_DNS_ERROR`       | false   | Exit the agent instead of retrying when a DNS lookup failure occurs on the hub connection.           | - |
| `EXTRA_FILESYSTEMS`       | unset   | Monitor extra disks if using binary. See [Additional Disks](./additional-disks).                     | - |
| `FAN_SENSORS`             | unset   | Whitelist or blacklist fan sensors. See [`FAN_SENSORS`](#fan-sensors).                               | 0.21.2 |
| `FILESYSTEM`              | unset   | Device, partition, or mount point to use for root disk stats.                                        | - |
| `GPU_COLLECTOR`           | unset   | Ordered comma-separated list of GPU collectors. Overrides auto-detection. See [`GPU_COLLECTOR`](#gpu-collector). | - |
| `HUB_HEADERS`             | unset   | Extra HTTP headers sent to the hub, e.g. for an authentication proxy. See [`HUB_HEADERS`](#hub-headers). | 0.21.1 |
| `HUB_URL`                 | unset   | URL of the hub.                                                                                      | - |
| `INTEL_GPU_DEVICE`        | unset   | Specify `-d` value for `intel_gpu_top`. See [Intel GPU](./gpu.md#intel).                             | 0.15.3 |
| `KEY`                     | unset   | Public SSH key(s) to use for authentication. Provided in hub.                                        | - |
| `KEY_FILE`                | unset   | Read public keys from a file instead of an environment variable.                                     | - |
| `LHM`                     | false   | Use LibreHardwareMonitor for Windows sensors.                                                        | 0.12.7 |
| `LISTEN`                  | 45876   | Port or host:port to listen on.                                                                      | - |
| `LOG_LEVEL`               | info    | Logging level. Valid values: "debug", "info", "warn", "error".                                       | - |
| `MEM_CALC`                | unset   | Overrides the default memory calculation.                                                            | - |
| `NETWORK`                 | unset   | Network for listener. "tcp", "tcp4", "tcp6", or "unix".                                              | - |
| `NICS`                    | unset   | Whitelist or blacklist network interfaces.                                                           | 0.12.11 |
| `NVML`                    | false   | Use NVML for NVIDIA GPU monitoring when `GPU_COLLECTOR` is unset.                                    | - |
| `PACKAGE_UPDATES_INTERVAL` | 1h     | Interval to check for package updates. `0` disables checks. See [Package Updates](./package-updates). | 0.21.0 |
| `PRIMARY_SENSOR`          | unset   | Display specific temperature sensor in 'All Systems' table.                                          | - |
| `PROXMOX_INSECURE_TLS`    | true    | Skip TLS certificate verification for the Proxmox VE API. See [TLS certificates](./proxmox#tls).     | 0.22.0 |
| `PROXMOX_NODE`            | detected | Name of the Proxmox VE node to monitor. See [Proxmox VE](./proxmox#configuration).                  | 0.22.0 |
| `PROXMOX_TOKEN`           | unset   | Proxmox VE API token (`USER@REALM!TOKENID=SECRET`). Enables [Proxmox VE monitoring](./proxmox).      | 0.22.0 |
| `PROXMOX_URL`             | `https://localhost:8006` | URL of the Proxmox VE API. See [Proxmox VE](./proxmox#configuration).               | 0.22.0 |
| `SENSORS`                 | unset   | Whitelist or blacklist temperature sensors.                                                          | - |
| `SENSORS_TIMEOUT`         | 2s      | Duration to customize the temperature collection timeout.                                            | 0.18.7 |
| `SERVICE_PATTERNS`        | unset   | List of systemd service patterns to monitor.                                                         | 0.18.5 |
| `SKIP_GPU`                | false   | Disable GPU monitoring.                                                                              | 0.12.12 |
| `SKIP_SYSTEMD`            | false   | Disable Systemd service monitoring.                                                                  | 0.17.0 |
| `SKIP_SYSTEMD_LOGS`       | false   | Disable systemd service logs. See [Systemd Services](./systemd.md#service-logs).                     | 0.21.0 |
| `SKIP_WIFI`               | false   | Disable Wi-Fi signal monitoring. See [Wi-Fi Monitoring](./wifi).                                     | 0.21.0 |
| `SMART_DEVICES`           | unset   | List of S.M.A.R.T. devices to monitor.                                                               | 0.15.1 |
| `SMART_DEVICES_SEPARATOR` | ,       | Separator used to split `SMART_DEVICES`                                                              | 0.18.3 |
| `SMART_INTERVAL`          | 1h      | Interval to check S.M.A.R.T. devices.                                                                | 0.18.0 |
| `SYS_SENSORS`             | unset   | Overrides sys path for sensors. See [#160](https://github.com/henrygd/beszel/discussions/160).       | - |
| `SYSTEM_NAME`             | unset   | Override system name on universal token registration. Defaults to hostname if unset.                 | 0.13.0 |
| `TOKEN`                   | unset   | WebSocket registration token. Provided in hub.                                                       | - |
| `TOKEN_FILE`              | unset   | Read token from a file instead of an environment variable.                                       | - |
| `USE_CGROUP`              | false   | Report CPU and memory from the agent's own container instead of the host. See [`USE_CGROUP`](#use-cgroup). | - |
| `ZFS_INTERVAL`            | 1h      | Interval to refresh ZFS pool details (scrub, vdevs, datasets).                                    | - |

### `ALL_PROXY`

Routes the agent's outbound WebSocket connection to the hub through a SOCKS5 proxy. Only `socks5://` and `socks5h://` schemes are supported (`socks5h` resolves DNS on the proxy side).

Example: `ALL_PROXY=socks5h://proxy.example.com:1080`

### `CA_CERT_FILE`

Agent-to-hub HTTPS connections use standard certificate and hostname verification. Public certificates trusted by the operating system require no additional configuration.

For hubs using a private or self-signed CA, set CA_CERT_FILE to a PEM certificate file:

```yaml
services:
  beszel-agent:
    volumes:
      - ./hub-ca.crt:/etc/beszel/hub-ca.crt:ro
    environment:
      HUB_URL: https://hub.internal.example
      CA_CERT_FILE: /etc/beszel/hub-ca.crt
```

The file may contain one or more CA certificates. These are added to the system trust store, so publicly trusted certificates continue to work.

The certificate must include a Subject Alternative Name (SAN) matching the hostname in HUB_URL. Missing, unreadable, empty, or malformed files prevent the agent from starting.

### `CONTAINER_NAME_LABEL` {#container-name-label}

Reports containers under a name taken from their Docker labels instead of the container name. This is useful on platforms like Coolify that add random suffixes to container names, which makes them hard to read and starts a new chart series on every redeploy.

Set it to a label key, or to a template that references labels with `${label}`. Other text in a template is used as is, and `$$` is a literal `$`.

```bash
# Use the value of a single label
CONTAINER_NAME_LABEL=coolify.serviceName

# Combine labels with other text
CONTAINER_NAME_LABEL='${coolify.projectName} - ${coolify.serviceName}'
```

Docker Compose treats `$` in `docker-compose.yml` as variable substitution, so write each `$` as `$$` there:

```yaml
services:
  beszel-agent:
    environment:
      CONTAINER_NAME_LABEL: $${coolify.projectName} - $${coolify.serviceName}
```

- If a referenced label is missing or empty, the container keeps its Docker name.
- If two or more containers would get the same name, such as replicas of one service, they all keep their Docker names so their stats aren't combined.
- [`EXCLUDE_CONTAINERS`](#exclude-containers) still matches the Docker name.
- Labels are read by the agent and are not sent to the hub.
- An invalid template is logged as an error and ignored.
- Chart history recorded before the change stays under the old names.

### `DATA_DIR`

Attempts to find a suitable directory if unset. Currently only used to store the system fingerprint, but may be used in the future for a SQLite database. The fingerprint is deterministic, so in most cases you can ignore warnings if no directory is found.

### `DOCKER_HOST`

Docker socket proxies provide a more secure alternative to a direct `docker.sock` connection by filtering API requests. Beszel only needs read access to container information. For [linuxserver/docker-socket-proxy](https://github.com/linuxserver/docker-socket-proxy) you would set `CONTAINERS=1`.

You may also set this to an empty string (`DOCKER_HOST=""`) to completely disable Docker monitoring.

### `DOCKER_IMAGE_CHECK`

The agent periodically queries container image registries to check whether newer images are available. Set `DOCKER_IMAGE_CHECK=false` to disable these checks and prevent the associated outbound registry requests. Image update checks are enabled by default.

### `DOCKER_STOPPED_CONTAINERS` {#docker-stopped-containers}

Set `DOCKER_STOPPED_CONTAINERS=true` to also report containers that are not running (exited, created, paused, or restarting). They appear in the containers table with their status, and containers that exited with an error or keep restarting are counted as issues in the systems table. Stopped containers have no resource usage, so they are not added to the charts.

This is disabled by default because hosts with many exited containers, such as CI runners, would send and store an entry for each one.

::: warning Requires hub 0.22.0 or newer
Older hubs don't recognize stopped containers and show them in the charts as empty series.
:::

### `DOCKER_TIMEOUT`

Overrides the default Docker API call timeout of `2100ms`. Accepts any Go duration string (e.g. `5s`, `500ms`). Increase this if you see Docker-related timeouts on slow systems.

### `EXIT_ON_DNS_ERROR`

When set to `true`, the agent exits immediately on a DNS lookup failure instead of retrying the connection. Useful in environments where a DNS failure indicates a permanent misconfiguration rather than a transient network issue.

### `FAN_SENSORS` {#fan-sensors}

Whitelist or blacklist fan sensors (Linux only). Uses the same syntax as [`SENSORS`](#sensors): treated as a whitelist by default, or as a blacklist when prefixed with `-`.

Values are matched against the fan names shown in the fan chart. These are `<chip>_<label>` when the hwmon driver provides a label, otherwise `<chip>_fan<N>` (for example, `nct6798_fan2`).

| `FAN_SENSORS` value | Mode      | Action                                              |
| ------------------- | --------- | --------------------------------------------------- |
| `foo_*`             | Whitelist | Only fans matching `foo_*` are allowed.             |
| `foo_1,bar_*`       | Whitelist | Only fans matching `foo_1` and `bar_*` are allowed. |
| `-foo_*`            | Blacklist | Excludes fans matching `foo_*`; all others allowed. |
| `-foo_1,bar_*`      | Blacklist | Excludes `foo_1` and `bar_*`; all others allowed.   |
| `""`                | Disabled  | Disable fan monitoring with an empty string.        |

`FAN_SENSORS` is independent of `SENSORS`. Setting `SENSORS=""` disables temperature monitoring only.

### `GPU_COLLECTOR` {#gpu-collector}

Comma-separated list of collectors to try in order. Overrides the default auto-detection priority. Valid values:

| Value           | Description                                      |
| --------------- | ------------------------------------------------ |
| `nvtop`         | nvtop (multi-vendor)                             |
| `nvml`          | NVIDIA Management Library                        |
| `nvidia-smi`    | NVIDIA System Management Interface               |
| `intel_sysfs`   | Intel sysfs interface                            |
| `intel_gpu_top` | Intel GPU top                                    |
| `amd_sysfs`     | AMD sysfs interface                              |
| `rocm-smi`      | AMD ROCm System Management Interface             |
| `macmon`        | macmon (Apple Silicon)                           |
| `powermetrics`  | powermetrics (macOS)                             |

Example: `GPU_COLLECTOR=nvml,nvidia-smi` tries NVML first, falling back to nvidia-smi.

### `HUB_HEADERS` {#hub-headers}

Extra HTTP headers the agent sends when connecting to the hub. Use this if the hub is behind an authentication proxy such as Cloudflare Access or Pangolin.

Each header uses the format `Name: value`. Separate multiple headers with newlines or commas:

```yaml
services:
  beszel-agent:
    environment:
      HUB_URL: https://beszel.example.com
      HUB_HEADERS: |
        CF-Access-Client-Id: abc123.access
        CF-Access-Client-Secret: def456
```

On a single line: `HUB_HEADERS="CF-Access-Client-Id: abc123.access, CF-Access-Client-Secret: def456"`

Values can't contain commas. To send multiple values for one header, repeat the header (e.g. `Cache-Control: no-cache, Cache-Control: no-store`).

`X-Token` and `X-Beszel` are reserved and will be ignored. A malformed value prevents the agent from starting.

### `KEY` / `KEY_FILE`

Multiple keys can be provided if they are separated by newlines. You can also leave comments by starting the line with `#`.

### `LHM`

Windows only. The agent includes [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) for detecting temperature sensors.

To use, set `LHM=true` and make sure [PawnIO](https://pawnio.eu/) is installed. If your sensors don't show up, try running the agent as administrator.

### `LISTEN`

The host must be a literal IP address or full path to a unix socket. If it is an IPv6 address it must be enclosed in square brackets, as in `[2001:db8::1]:45876`.

### `MEM_CALC`

The default value for used memory is based on gopsutil's [Used](https://pkg.go.dev/github.com/shirou/gopsutil/v4@v4.24.6/mem#VirtualMemoryStat) calculation, which should align fairly closely with `free`. Set `MEM_CALC` to `htop` to align with htop's calculation.

### `NETWORK`

Default depends on the address value. If the address starts with `/`, it is treated as a unix socket. Otherwise, `tcp` is used.

### `NICS`

Treated as a whitelist by default. Can be used as a blacklist by prefixing with `-`.

| `NICS` value   | Mode      | Action                                                    |
| --------------- | --------- | --------------------------------------------------------- |
| `foo_*`        | Whitelist | Only interfaces matching `foo_*` are allowed.             |
| `foo_1,bar_*`  | Whitelist | Only `foo_1` and `bar_*` interfaces allowed.              |
| `-foo_*`       | Blacklist | Excludes interfaces matching `foo_*`; all others allowed. |
| `-foo_1,bar_*` | Blacklist | Excludes `foo_1` and `bar_*`; all others allowed.         |
| `""`           | Disabled  | Disable interface bandwidth monitoring (empty string).   |

### `PRIMARY_SENSOR`

The highest temperature will be used if a specific sensor is not defined.

### `SENSORS`

Treated as a whitelist by default. Can be used as a blacklist by prefixing with `-`.

| `SENSORS` value | Mode      | Action                                                 |
| --------------- | --------- | ------------------------------------------------------ |
| `foo_*`         | Whitelist | Only sensors matching `foo_*` are allowed.             |
| `foo_1,bar_*`   | Whitelist | Only sensors matching `foo_1` and `bar_*` are allowed. |
| `-foo_*`        | Blacklist | Excludes sensors matching `foo_*`; all others allowed. |
| `-foo_1,bar_*` | Blacklist | Excludes `foo_1` and `bar_*`; all others allowed.      |
| `""`           | Disabled  | Disable temperature monitoring with an empty string.   |

### `SERVICE_PATTERNS`

Comma-separated list of glob patterns to match systemd service names. Services matching any of the patterns will be monitored. Others will be ignored.

```dotenv
SERVICE_PATTERNS="beszel*,docker*,kubelet*"
```

<!-- Only matched services are eligible to trigger the [Failed Services alert](./systemd.md#alerts). -->

### `SKIP_SYSTEMD_LOGS`

Set to `true` to stop the agent from serving systemd service logs. The logs panel is hidden in the web UI.

```dotenv
SKIP_SYSTEMD_LOGS=true
```

### `SMART_DEVICES`

Used to override the devices detected by `smartctl --scan`. Each device is specified as a colon-separated pair of the device path and (optionally) the device type. For example:

```dotenv
SMART_DEVICES=/dev/nvme0:nvme,/dev/sda:sat
```

This does not need to be a full list and will be merged with other devices detected by `smartctl --scan`. Unless it is set to an empty string, in which case SMART monitoring will be disabled entirely.

### `USE_CGROUP` {#use-cgroup}

Linux only. By default, an agent running in Docker or Podman reports the host's CPU and memory. Set `USE_CGROUP=true` to report usage and limits from the agent's own container instead, using its cgroup (v1 or v2). This is useful when the container itself is what you want to monitor, such as an isolated environment without access to the host.

- CPU usage is measured against the container's CPU quota or cpuset, if one is set. Per-core usage is not shown in this mode.
- Total memory is the container's memory limit, or the host's total if no limit is set. File cache is reported as cache rather than used memory, while shared memory and tmpfs count as used. `MEM_CALC` does not apply.
- Other metrics, including swap, are unaffected. If cgroup data can't be read, the agent falls back to host metrics.

The container needs its own cgroup namespace, which is the default for Docker and Podman on cgroup v2. If the container runs with `--cgroupns=host` (`cgroup: host` in Compose), the agent sees the host's root cgroup, so metrics cover the whole host and a warning is logged at startup.

Inside LXC, CPU already uses cgroup accounting automatically. Set `USE_CGROUP=true` to use the cgroup for memory as well.

### `EXCLUDE_CONTAINERS` {#exclude-containers}

Exclude containers from being monitored based on their name. Supports comma-separated patterns with wildcard matching using `*`.

Examples:

```bash
# Exclude specific containers by exact name
EXCLUDE_CONTAINERS="test-web,test-api"

# Exclude all containers starting with "test-"
EXCLUDE_CONTAINERS="test-*"

# Exclude all containers ending with "-staging"
EXCLUDE_CONTAINERS="*-staging"

# Exclude containers with pattern in the middle
EXCLUDE_CONTAINERS="*-temp-*"

# Multiple patterns (exclude test containers and staging containers)
EXCLUDE_CONTAINERS="test-*,*-staging,dev-*"
```

## Deprecations

These variables are deprecated but will remain for backward compatibility.

| Name        | Default | Description |
| ----------- | ------- | ----------- |
| `AMD_SYSFS` | false   | Use AMD sysfs interface instead of `rocm-smi` for AMD GPU data. Use `GPU_COLLECTOR=amd_sysfs` instead. |
| `PORT`      | 45876   | Renamed to `LISTEN`. |

## Setting environment variables

### Docker

For Docker Compose, use the `environment` or `env_file` attributes in `docker-compose.yml` ([instructions](https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/)).

For `docker run`, use the `-e`, `--env`, or `--env-file` flags ([instructions](https://docs.docker.com/reference/cli/docker/container/run/#env)).

### Windows

Edit the service in NSSM by running the command below. Scroll to the right in the GUI to find environment variables.

```powershell
nssm edit beszel-agent
```

You can also change options directly from the command line:

```powershell
nssm set beszel-agent AppEnvironmentExtra "+EXTRA_FILESYSTEMS=D:,E:"
```

Restart the service when finished: `nssm restart beszel-agent`

### Homebrew

Environment variables are set in `~/.homebrew/services/beszel-agent.env`, or `$XDG_CONFIG_HOME/homebrew/services/beszel-agent.env` if `XDG_CONFIG_HOME` is set. Use one `KEY=value` per line:

```ini
KEY=ssh-ed25519 AAAA...
LISTEN=45876
EXTRA_FILESYSTEMS=sdb1,sdc1
```

- Values are used as-is. Do not wrap them in quotes, and variables such as `$PATH` are not expanded.
- Lines starting with `#` are comments.
- Homebrew ignores the file if it is group- or world-writable, so set its permissions with `chmod 600`.
- The file is not used for services started with `sudo brew services`.

Restart the service after editing: `brew services restart beszel-agent`

If your configuration is still in `~/.config/beszel/beszel-agent.env`, see [Migrating from the henrygd/beszel tap](./agent-installation#homebrew-migration).

### Systemd

The service configuration is usually located in `/etc/systemd/system/beszel-agent.service`. Edit env vars in the `[Service]` section, either directly with `Environment="KEY=VALUE"` or with an env file defined in `EnvironmentFile=PATH`.

Alternatively, you can create an override file for your modifications with `systemctl edit beszel` or `systemctl edit beszel-agent` ([instructions](https://docs.fedoraproject.org/en-US/quick-docs/systemd-understanding-and-administering/#_modifying_existing_systemd_services)).

You can also use `KEY_FILE` and `TOKEN_FILE` to load secrets from protected files (see [issue #1627](https://github.com/henrygd/beszel/issues/1627)).

After editing the service, reload the configuration and restart:

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent # or beszel for the hub
```

### Binary direct execution

Include the environment variables as command line arguments. For example: `MEM_CALC=htop ./beszel-agent`.
