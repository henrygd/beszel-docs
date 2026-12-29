# 环境变量

列表值应以逗号分隔且不带空格。例如：`SENSORS=sensor_1,sensor_2`。

## 中心 (Hub)

环境变量可以选择性地以 `BESZEL_HUB_` 作为前缀。

| 名称                    | 默认值 | 描述                                                                                                                             |
| ----------------------- | ------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `AGENT_LISTEN`          | 未设置 | 额外监听器的端口或 `host:port`，该监听器仅提供代理连接端点。参见[下文](#agent-listen)。                                           |
| `APP_URL`               | 未设置 | 中心的 URL，用于电子邮件和通知中的链接。如果 [从子路径提供服务](./reverse-proxy)，则必须设置。                                   |
| `AUTO_LOGIN`            | 未设置 | 自动认证的用户邮箱。                                                                                                             |
| `CHECK_UPDATES`         | false  | 允许中心检查更新并显示通知。                                                                                                     |
| `CONTAINER_DETAILS`     | true   | 允许在 Web 界面中查看容器详情（inspect, logs）。                                                                                 |
| `CSP`                   | 未设置 | 添加具有此值的 [Content-Security-Policy](https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Headers/Content-Security-Policy) 头。 |
| `DISABLE_PASSWORD_AUTH` | false  | 禁用密码认证。                                                                                                                   |
| `DISABLE_SSH`           | false  | 禁用中心到代理的 SSH 连接。代理必须通过 WebSocket 连接。                                                                         |
| `HEARTBEAT_INTERVAL`    | `60`   | 心跳 ping 之间的间隔秒数。若未设置 `HEARTBEAT_URL` 则无效。                                                                     |
| `HEARTBEAT_METHOD`      | `POST` | 心跳 ping 使用的 HTTP 方法。有效值：`GET`、`POST`、`HEAD`。                                                                     |
| `HEARTBEAT_URL`         | 未设置 | 定期 ping 的外部 URL。启用[心跳监控](#heartbeat-monitoring)。为空时禁用此功能。                                                  |
| `MCP`                   | false  | 在 `/mcp` 启用供 AI 助手使用的 [MCP 服务器](./mcp)。                                                                              |
| `MFA_OTP`               | false  | 为用户和/或超级用户启用 OTP 认证。                                                                                               |
| `OAUTH_DEFAULT_USER_ROLE` | `user` | 通过 OAuth2 / OIDC 新建用户时分配的角色。有效值：`user`、`readonly`。 |
| `OAUTH_DISABLE_POPUP`   | false  | 禁用 OAuth2 弹出窗口。适用于反向代理或嵌入式浏览器环境中使用 OAuth 的场景。                                                      |
| `SHARE_ALL_SYSTEMS`     | false  | 允许所有用户访问所有系统。除非用户被分配了 `readonly` 角色，否则他们还可以编辑或删除任何系统。                                    |
| `SYNC_SYSTEM_NAMES`     | false  | 设为 `true` 时，代理连接后使用其主机名更新系统显示名称。                                                                         |
| `TRUSTED_AUTH_HEADER`   | 未设置 | 用于转发身份验证的可信头。                                                                                                       |
| `TRUSTED_PROXY_IPS`     | 未设置 | 逗号分隔的 IP 或 CIDR 范围。设置后，仅对来自这些地址的请求信任 `TRUSTED_AUTH_HEADER`。                                           |
| `USER_CREATION`         | false  | 启用 OAuth2 / OIDC 的自动用户创建。                                                                                              |
| `USER_EMAIL`            | 未设置 | 使用此邮箱创建第一个用户，该用户将被分配管理员角色（仅限新安装）。                                                               |
| `USER_PASSWORD`         | 未设置 | 使用此密码创建第一个用户。                                                                                                       |

### `AGENT_LISTEN`

默认情况下，代理连接到与 Web 界面相同的端口。设置 `AGENT_LISTEN` 后，中心会额外监听一个单独的端口，该端口仅提供代理 WebSocket 端点（`/api/beszel/agent-connect`）。其他所有路径均返回 404，因此无法通过此端口访问 Web 界面和 API。代理的认证方式（令牌、指纹、SSH 密钥）与主端口相同。

该值可以是端口（`AGENT_LISTEN=8091`，监听所有网络接口）或 `host:port`（`AGENT_LISTEN=127.0.0.1:8091`、`AGENT_LISTEN=[::1]:8091`）。如果值无效或端口无法绑定，中心将在启动时退出。

当 Web 界面位于负责身份验证的反向代理之后（例如配合 `TRUSTED_AUTH_HEADER`），且您不想暴露主端口时，此选项非常有用。使用 `--http=127.0.0.1:8090` 将主端口绑定到本地（或通过防火墙限制），经由代理访问，并将代理的 `HUB_URL` 指向代理端口，例如 `HUB_URL=http://hub.example.com:8091`。

在 Docker 中运行时，请记得发布代理端口（`8091:8091`）。

### `AUTO_LOGIN`

不要设置此选项，除非您想要完全绕过身份验证并使用一个用户账户。

### `DISABLE_PASSWORD_AUTH`

这不会完全禁用身份验证。如果您想使用 OAuth 代替密码登录，它会禁用密码登录。

### `DISABLE_SSH`

默认情况下，当代理没有活动的 WebSocket 连接时，中心会尝试通过 SSH 连接该代理。设置 `DISABLE_SSH=true` 可关闭此行为。断开连接的系统会被标记为离线，中心将等待代理通过 WebSocket 重新连接，而不是反复尝试连接。

如果您的所有代理都通过 WebSocket 连接，尤其是其中一些会定期关机时，此选项很有用。代理需要设置 `HUB_URL` 和 `TOKEN` 才能连接到中心。

这与代理的 `DISABLE_SSH` 变量不同，后者用于禁用代理的 SSH 服务器。

### `MFA_OTP`

如果为 `true`，将为用户和超级用户启用通过电子邮件一次性密码 (OTP) 的多因素认证 (MFA)。如果设置为 `superusers`，只有超级用户需要使用 OTP（登录 PocketBase 时）。

除非您已配置 SMTP 服务器，否则不要启用此功能。

### `SHARE_ALL_SYSTEMS`

如果为 true，所有用户都可以看到系统。除非用户被分配了 `readonly` 角色，否则他们还可以编辑或删除任何系统。

### `SYNC_SYSTEM_NAMES`

在中心设置 `SYNC_SYSTEM_NAMES=true` 后，系统显示名称会与代理报告的主机名同步。中心在每次代理连接时获取一次系统详情，并用报告的主机名替换自定义显示名称。代理在启动时读取主机名，因此更改主机名后需重启代理。

### `OAUTH_DEFAULT_USER_ROLE`

设置在启用 [`USER_CREATION`](./oauth#自动用户创建) 时，通过 OAuth2 / OIDC 新建用户所分配的角色。有效值为 `user`（默认）和 `readonly`。其他任何值（包括 `admin`）都会回退为 `user` 并记录一条警告日志。

此设置仅在首次创建用户时生效，不会更改现有用户的角色，管理员设置的角色在之后的 OAuth 登录中也会保留。

### `OAUTH_DISABLE_POPUP`

设置为 `true` 时，OAuth2 登录流程将在同一窗口中打开，而非弹出窗口。当反向代理或浏览器环境阻止弹出窗口时，请设置此选项。

重定向流程要求用户在提供商的设置中，将应用的基础 URL（例如 `https://beszel.example.com/`）注册为额外的 OAuth 重定向 URI，与现有的 `{url}/api/oauth2-redirect` 条目并列。

### 心跳监控 {#heartbeat-monitoring}

若通过环境变量设置，这些值优先生效，且设置页面将变为只读。

设置 `HEARTBEAT_URL` 后，Beszel 会定期向指定 URL 发送出站 ping（例如 [Healthchecks.io](https://healthchecks.io)、[BetterStack](https://betterstack.com) 或 [Uptime Kuma](https://github.com/louislam/uptime-kuma) 端点）。这让您可以通过"死人开关"方式监控 Beszel 实例自身的健康状态——若 ping 停止到达，外部服务将向您发出警报。

使用默认的 `POST` 方法时，Beszel 会发送包含当前状态摘要的 JSON 负载：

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

对于仅需要简单 ping 请求而无需请求体的服务，请使用 `GET` 或 `HEAD`。

### `TRUSTED_AUTH_HEADER`

除非您正在实现自己的身份验证并希望绕过内置身份验证，否则不要设置此选项。指定的头应包含已认证用户的电子邮件。例如，当使用 Cloudflare Access 时，您可能会设置 `TRUSTED_AUTH_HEADER=Cf-Access-Authenticated-User-Email`，因为 Cloudflare 使用该头来提供用户电子邮件。

### `TRUSTED_PROXY_IPS`

默认情况下，中心会对所有请求的 `TRUSTED_AUTH_HEADER` 予以信任，无论请求来自何处。如果无需经过反向代理即可直接访问中心，任何能直接访问中心的人都可以自行设置该头。

将 `TRUSTED_PROXY_IPS` 设置为代理连接来源的地址，以逗号分隔的 IP 或 CIDR 范围列表表示。来自其他地址的请求将忽略该头，并回落到常规登录。例如，为固定地址的代理容器设置 `TRUSTED_PROXY_IPS=172.18.0.5`，或为私有网段设置 `TRUSTED_PROXY_IPS=10.0.0.0/8,fd00::/8`。

该检查使用连接来源的地址，而非 `X-Forwarded-For`，因此请填写代理本身的地址。不是有效 IP 或 CIDR 范围的条目将被跳过，并在中心的控制台输出中显示警告。如果所有条目均无效，则该头在任何地址都不被信任。

## 代理 (Agent)

环境变量可以选择性地以 `BESZEL_AGENT_` 作为前缀。

| 名称                      | 默认值 | 描述                                                                                         | Since |
| ------------------------- | ------ | -------------------------------------------------------------------------------------------- | ----- |
| `ALL_PROXY`               | 未设置 | 代理出站 WebSocket 连接至中心的 SOCKS5 代理。                                                                                                 | - |
| `CA_CERT_FILE`            | 未设置 | 如果中心使用私有 CA 或自签名 CA，则设置为 PEM 证书文件。                                                                                       | 0.19.0 |
| `CONTAINER_NAME_LABEL`    | 未设置 | 使用 Docker 标签或标签模板为容器命名。详见 [`CONTAINER_NAME_LABEL`](#container-name-label)。 | 0.21.1 |
| `DATA_DIR`                | 未设置 | 持久数据目录。                                                                               | - |
| `DISABLE_SSH`             | false  | 禁用 SSH 服务器（仅 WebSocket 连接）。                                                         | 0.18.4 |
| `DISK_USAGE_CACHE`        | 未设置 | 提供类似 `5m` 或 `1h` 的持续时间来缓存额外磁盘的使用情况，避免唤醒它们进行重新检查。         | 0.17.0 |
| `DOCKER_HOST`             | 未设置 | 覆盖 Docker 主机 (docker.sock)。                                                             | - |
| `DOCKER_IMAGE_CHECK`      | true   | 检查容器镜像是否有可用更新。设置为 `false` 可禁用镜像仓库请求。                              | - |
| `DOCKER_STOPPED_CONTAINERS` | false | 同时报告已停止、已退出和已暂停的容器。参见 [`DOCKER_STOPPED_CONTAINERS`](#docker-stopped-containers)。 | 0.22.0 |
| `DOCKER_TIMEOUT`          | `2100ms`| 覆盖 Docker API 调用超时。接受 Go 时长格式（如 `5s`、`2100ms`）。                     | - |
| `EXCLUDE_CONTAINERS`      | 未设置 | 排除容器不被监控。                                                                           | 0.15.3 |
| `EXCLUDE_SMART`           | 未设置 | 排除 S.M.A.R.T. 设备不被监控。                                                               | 0.16.0 |
| `EXIT_ON_DNS_ERROR`       | false  | 发生 DNS 查询失败时退出代理，而非重试连接。                                              | - |
| `EXTRA_FILESYSTEMS`       | 未设置 | 如果使用二进制文件，则监控额外的磁盘。请参阅 [其他磁盘](./additional-disks.md)。             | - |
| `FAN_SENSORS`             | 未设置 | 风扇传感器的白名单或黑名单。详见 [`FAN_SENSORS`](#fan-sensors)。                             | 0.21.2 |
| `FILESYSTEM`              | 未设置 | 用于根磁盘统计的设备、分区或挂载点。                                                         | - |
| `GPU_COLLECTOR`           | 未设置 | 按优先级排列的 GPU 采集器逗号分隔列表，覆盖自动检测。详见 [`GPU_COLLECTOR`](#gpu-collector)。 | - |
| `HUB_HEADERS`             | 未设置 | 发送至中心的额外 HTTP 请求头，例如用于身份验证代理。详见 [`HUB_HEADERS`](#hub-headers)。     | 0.21.1 |
| `HUB_URL`                 | 未设置 | 中心的 URL。                                                                                 | - |
| `INTEL_GPU_DEVICE`        | 未设置 | 指定 `intel_gpu_top` 的 `-d` 值。请参阅 [Intel GPU](./gpu.md#intel)。                        | 0.15.3 |
| `KEY`                     | 未设置 | 用于身份验证的公共 SSH 密钥（可多个）。在中心提供。                                          | - |
| `KEY_FILE`                | 未设置 | 从文件中读取公钥（可多个），而不是从环境变量中读取。                                         | - |
| `LHM`                     | false  | 为 Windows 传感器使用 LibreHardwareMonitor。                                                 | 0.12.7 |
| `LISTEN`                  | 45876  | 监听的端口或主机:端口。                                                                      | - |
| `LOG_LEVEL`               | info   | 日志级别。有效值: "debug", "info", "warn", "error"。                                         | - |
| `MEM_CALC`                | 未设置 | 覆盖默认内存计算。                                                                           | - |
| `NETWORK`                 | 未设置 | 监听器的网络类型。"tcp"、"tcp4"、"tcp6" 或 "unix"。                                          | - |
| `NICS`                    | 未设置 | 网络接口的白名单或黑名单。                                                                   | 0.12.11 |
| `NVML`                    | false  | 未设置 `GPU_COLLECTOR` 时，使用 NVML 监控 NVIDIA GPU。                                      | - |
| `PACKAGE_UPDATES_INTERVAL` | 1h    | 检查软件包更新的间隔时间。设置为 `0` 可禁用检查。请参阅[软件包更新](./package-updates)。         | 0.21.0 |
| `PRIMARY_SENSOR`          | 未设置 | 在"所有系统"表格中显示的特定温度传感器。                                                     | - |
| `PROXMOX_INSECURE_TLS` | true | 跳过 Proxmox VE API 的 TLS 证书验证。请参阅 [TLS 证书](./proxmox#tls)。 | 0.22.0 |
| `PROXMOX_NODE` | 自动检测 | 要监控的 Proxmox VE 节点名称。请参阅 [Proxmox VE](./proxmox#configuration)。 | 0.22.0 |
| `PROXMOX_TOKEN` | 未设置 | Proxmox VE API 令牌（`USER@REALM!TOKENID=SECRET`）。设置后启用 [Proxmox VE 监控](./proxmox)。 | 0.22.0 |
| `PROXMOX_URL` | `https://localhost:8006` | Proxmox VE API 的 URL。请参阅 [Proxmox VE](./proxmox#configuration)。 | 0.22.0 |
| `SENSORS`                 | 未设置 | 温度传感器的白名单或黑名单。                                                                 | - |
| `SENSORS_TIMEOUT`         | 2s     | 用于自定义温度采集超时的持续时间。                                                           | 0.18.7 |
| `SERVICE_PATTERNS`        | 未设置 | 要监控的 systemd 服务模式列表。                                                              | 0.18.5 |
| `SKIP_GPU`                | false  | 禁用 GPU 监控。                                                                              | 0.12.12 |
| `SKIP_SYSTEMD`            | false  | 禁用 Systemd 服务监控。                                                                      | 0.17.0 |
| `SKIP_SYSTEMD_LOGS`       | false  | 禁用 systemd 服务日志。参见 [Systemd 服务](./systemd.md#服务日志)。                          | 0.21.0 |
| `SKIP_WIFI`               | false  | 禁用 Wi-Fi 信号监控。请参阅[Wi-Fi 监控](./wifi)。                                            | 0.21.0 |
| `SMART_DEVICES`           | 未设置 | 要监控的 S.M.A.R.T. 设备列表。                                                               | 0.15.1 |
| `SMART_DEVICES_SEPARATOR` | ,      | 用于分割 `SMART_DEVICES` 的分隔符                                                            | 0.18.3 |
| `SMART_INTERVAL`          | 1h     | 检查 S.M.A.R.T. 设备的间隔时间。                                                             | 0.18.0 |
| `SYS_SENSORS`             | 未设置 | 覆盖用于传感器的系统路径。请参阅 [#160](https://github.com/henrygd/beszel/discussions/160)。 | - |
| `SYSTEM_NAME`             | 未设置 | 在通用令牌注册时覆盖系统名称。未设置时默认为主机名。                                         | 0.13.0 |
| `TOKEN`                   | 未设置 | WebSocket 注册令牌。在中心提供。                                                             | - |
| `TOKEN_FILE`              | 未设置 | 从文件中读取令牌，而不是从环境变量中读取。                                                   | - |
| `USE_CGROUP`              | false  | 报告代理自身容器（而非主机）的 CPU 和内存。请参阅 [`USE_CGROUP`](#use-cgroup)。                  | - |
| `ZFS_INTERVAL`            | 1h     | 刷新 ZFS 存储池详细信息（清理、vdev、数据集）的间隔时间。                                      | - |

### `ALL_PROXY`

将代理出站 WebSocket 连接路由通过 SOCKS5 代理。仅支持 `socks5://` 和 `socks5h://` 协议（`socks5h` 在代理端解析 DNS）。

示例：`ALL_PROXY=socks5h://proxy.example.com:1080`

### `CA_CERT_FILE`

代理与中心之间的 HTTPS 连接使用标准的证书和主机名验证。受操作系统信任的公共证书无需额外配置。

如果中心使用私有 CA 或自签名 CA，请将 `CA_CERT_FILE` 设置为 PEM 证书文件：

```yaml
services:
  beszel-agent:
    volumes:
      - ./hub-ca.crt:/etc/beszel/hub-ca.crt:ro
    environment:
      HUB_URL: https://hub.internal.example
      CA_CERT_FILE: /etc/beszel/hub-ca.crt
```

该文件可以包含一个或多个 CA 证书。这些证书会添加到系统信任存储中，因此受公共信任的证书仍可正常使用。

证书必须包含与 `HUB_URL` 中主机名匹配的主题备用名称（SAN）。如果文件缺失、无法读取、为空或格式错误，代理将无法启动。

### `CONTAINER_NAME_LABEL` {#container-name-label}

使用容器的 Docker 标签生成上报的名称，而不是使用容器名称。适用于 Coolify 等会在容器名称后添加随机后缀的平台，这类名称难以辨认，并且每次重新部署都会产生新的图表序列。

可设置为一个标签键，或使用 `${label}` 引用标签的模板。模板中的其他文本按原样保留，`$$` 表示字面量 `$`。

```bash
# 使用单个标签的值
CONTAINER_NAME_LABEL=coolify.serviceName

# 将多个标签与其他文本组合
CONTAINER_NAME_LABEL='${coolify.projectName} - ${coolify.serviceName}'
```

Docker Compose 会将 `docker-compose.yml` 中的 `$` 视为变量替换，因此在其中需将每个 `$` 写为 `$$`：

```yaml
services:
  beszel-agent:
    environment:
      CONTAINER_NAME_LABEL: $${coolify.projectName} - $${coolify.serviceName}
```

- 如果引用的标签缺失或为空，容器将保留其 Docker 名称。
- 如果两个或多个容器会得到相同的名称（例如同一服务的多个副本），它们都会保留各自的 Docker 名称，以免统计数据被合并。
- [`EXCLUDE_CONTAINERS`](#exclude-containers) 仍然匹配 Docker 名称。
- 标签由代理读取，不会发送到中心。
- 无效的模板会记录为错误并被忽略。
- 更改之前记录的图表历史仍保留在旧名称下。

### `DATA_DIR`

如果未设置，则尝试查找合适的目录。目前仅用于存储系统指纹，但将来可能用于 SQLite 数据库。指纹是确定性的，因此在大多数情况下，如果找不到目录，可以忽略警告。

### `DOCKER_HOST`

Docker 套接字代理通过过滤 API 请求，提供了比直接连接 `docker.sock` 更安全的选择。Beszel 只需要读取容器信息的权限。对于 [linuxserver/docker-socket-proxy](https://github.com/linuxserver/docker-socket-proxy)，您需要设置 `CONTAINERS=1`．

您也可以将其设置为空字符串（`DOCKER_HOST=""`）以完全禁用 Docker 监控。

### `DOCKER_IMAGE_CHECK`

代理会定期查询容器镜像仓库，以检查是否有较新的镜像可用。设置 `DOCKER_IMAGE_CHECK=false` 可禁用这些检查，并阻止相关的出站镜像仓库请求。默认启用镜像更新检查。

### `DOCKER_STOPPED_CONTAINERS` {#docker-stopped-containers}

设置 `DOCKER_STOPPED_CONTAINERS=true` 后，代理还会报告未运行的容器（已退出、已创建、已暂停或正在重启）。这些容器会连同其状态显示在容器表中，以错误退出或反复重启的容器会在系统表中计为问题。已停止的容器没有资源使用数据，因此不会添加到图表中。

此功能默认禁用，因为存在大量已退出容器的主机（例如 CI 运行器）会为每个容器发送并存储一条记录。

::: warning 需要 Hub 0.22.0 或更高版本
旧版 Hub 无法识别已停止的容器，会在图表中将其显示为空数据系列。
:::

### `DOCKER_TIMEOUT`

覆盖默认 Docker API 调用超时（`2100ms`）。接受任意 Go 时长字符串（如 `5s`、`500ms`）。若在慢速系统上出现 Docker 超时，可适当增大此值。

### `EXIT_ON_DNS_ERROR`

设置为 `true` 时，代理在发生 DNS 查询失败时立即退出，而非重试连接。适用于 DNS 失败表示永久性配置错误而非临时网络问题的环境。

### `FAN_SENSORS` {#fan-sensors}

风扇传感器的白名单或黑名单（仅限 Linux）。语法与 [`SENSORS`](#sensors) 相同：默认作为白名单处理，加上 `-` 前缀则作为黑名单使用。

匹配的名称为风扇图表中显示的风扇名称。若 hwmon 驱动提供了标签，则为 `<chip>_<label>`，否则为 `<chip>_fan<N>`（例如 `nct6798_fan2`）。

| `FAN_SENSORS` 值 | 模式   | 操作                                    |
| ---------------- | ------ | --------------------------------------- |
| `foo_*`          | 白名单 | 只允许匹配 `foo_*` 的风扇。             |
| `foo_1,bar_*`    | 白名单 | 只允许 `foo_1` 和 `bar_*` 风扇。        |
| `-foo_*`         | 黑名单 | 排除匹配 `foo_*` 的风扇；允许所有其他。 |
| `-foo_1,bar_*`   | 黑名单 | 排除 `foo_1` 和 `bar_*`；允许所有其他。 |
| `""`             | 禁用   | 使用空字符串禁用风扇监控。              |

`FAN_SENSORS` 与 `SENSORS` 相互独立。设置 `SENSORS=""` 仅会禁用温度监控。

### `GPU_COLLECTOR` {#gpu-collector}

按优先级排列的采集器逗号分隔列表，覆盖默认自动检测顺序。有效值：

| 值               | 说明                                              |
| ---------------- | ------------------------------------------------- |
| `nvtop`          | nvtop（多厂商）                                   |
| `nvml`           | NVIDIA 管理库                                     |
| `nvidia-smi`     | NVIDIA 系统管理接口                               |
| `intel_sysfs`    | Intel sysfs 接口                                  |
| `intel_gpu_top`  | Intel GPU top                                     |
| `amd_sysfs`      | AMD sysfs 接口                                    |
| `rocm-smi`       | AMD ROCm 系统管理接口                             |
| `macmon`         | macmon（Apple Silicon）                           |
| `powermetrics`   | powermetrics（macOS）                             |

示例：`GPU_COLLECTOR=nvml,nvidia-smi` 优先尝试 NVML，失败时回退到 nvidia-smi。

### `HUB_HEADERS` {#hub-headers}

代理连接中心时发送的额外 HTTP 请求头。如果中心位于 Cloudflare Access 或 Pangolin 等身份验证代理之后，请使用此选项。

每个请求头的格式为 `Name: value`。多个请求头之间用换行符或逗号分隔：

```yaml
services:
  beszel-agent:
    environment:
      HUB_URL: https://beszel.example.com
      HUB_HEADERS: |
        CF-Access-Client-Id: abc123.access
        CF-Access-Client-Secret: def456
```

单行写法：`HUB_HEADERS="CF-Access-Client-Id: abc123.access, CF-Access-Client-Secret: def456"`

值中不能包含逗号。如需为同一请求头发送多个值，请重复该请求头（例如 `Cache-Control: no-cache, Cache-Control: no-store`）。

`X-Token` 和 `X-Beszel` 为保留请求头，将被忽略。如果值格式错误，代理将无法启动。

### `KEY` / `KEY_FILE`

可以提供多个密钥，只需用换行符分隔。您也可以通过以 `#` 开头的行添加注释。

### `LHM`

仅限 Windows。代理程序包含 [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) 用于检测温度传感器。

要使用，请设置 `LHM=true` 并确保已安装 [PawnIO](https://pawnio.eu/)。如果您的传感器没有显示，请尝试以管理员身份运行代理程序。

### `LISTEN`

主机必须是一个字面量 IP 地址或 Unix 套接字的完整路径。如果是 IPv6 地址，则必须用方括号括起来，例如 `[2001:db8::1]:45876`。

### `MEM_CALC`

已用内存的默认值基于 gopsutil 的 [Used](https://pkg.go.dev/github.com/shirou/gopsutil/v4@v4.24.6/mem#VirtualMemoryStat) 计算，该计算应该与 `free` 非常接近。将 `MEM_CALC` 设置为 `htop` 以使其与 htop 的计算保持一致。

### `NETWORK`

默认值取决于地址值。如果地址以 `/` 开头，则视为 Unix 套接字。否则，使用 `tcp`。

### `NICS`

默认情况下作为白名单处理。可以通过在前面加上 `-` 作为黑名单使用。

| `NICS` 值      | 模式   | 操作                                        |
| -------------- | ------ | ------------------------------------------- |
| `foo_*`        | 白名单 | 只允许匹配 `foo_*` 的网络接口。             |
| `foo_1,bar_*`  | 白名单 | 只允许 `foo_1` 和 `bar_*` 网络接口。        |
| `-foo_*`       | 黑名单 | 排除匹配 `foo_*` 的网络接口；允许所有其他。 |
| `-foo_1,bar_*` | 黑名单 | 排除 `foo_1` 和 `bar_*`；允许所有其他。     |
| `""`           | 禁用   | 使用空字符串禁用网卡带宽监控。               |

### `PRIMARY_SENSOR`

如果未定义特定传感器，则将使用最高温度。

### `SENSORS`

默认情况下作为白名单处理。可以通过在前面加上 `-` 作为黑名单使用。

| `SENSORS` 值   | 模式   | 操作                                      |
| -------------- | ------ | ----------------------------------------- |
| `foo_*`        | 白名单 | 只允许匹配 `foo_*` 的传感器。             |
| `foo_1,bar_*`  | 白名单 | 只允许 `foo_1` 和 `bar_*` 传感器。        |
| `-foo_*`       | 黑名单 | 排除匹配 `foo_*` 的传感器；允许所有其他。 |
| `-foo_1,bar_*` | 黑名单 | 排除 `foo_1` 和 `bar_*`；允许所有其他。   |
| `""`           | 禁用   | 使用空字符串禁用温度监控。                |

### `SERVICE_PATTERNS`

用于匹配 systemd 服务名称的逗号分隔的 glob 模式列表。匹配任何模式的服务将被监控。其他服务将被忽略。

```dotenv
SERVICE_PATTERNS="beszel*,docker*,kubelet*"
```

只有匹配的服务才有资格触发 [故障服务警报](./systemd.md#警报)。

### `SKIP_SYSTEMD_LOGS`

设置为 `true` 可禁止代理提供 systemd 服务日志。Web UI 中的日志面板将被隐藏。

```dotenv
SKIP_SYSTEMD_LOGS=true
```

### `SMART_DEVICES`

用于覆盖 `smartctl --scan` 检测到的设备。每个设备指定为冒号分隔的对，由设备路径和（可选的）设备类型组成。例如：

```dotenv
SMART_DEVICES=/dev/nvme0:nvme,/dev/sda:sat
```

这不需要是完整列表，将与 `smartctl --scan` 检测到的其他设备合并。除非它被设置为空字符串，在这种情况下将完全禁用 SMART 监控。

### `USE_CGROUP` {#use-cgroup}

仅限 Linux。默认情况下，在 Docker 或 Podman 中运行的代理报告的是主机的 CPU 和内存。设置 `USE_CGROUP=true` 后，代理将改为通过其 cgroup（v1 或 v2）报告自身容器的使用量和限制。当您要监控的对象是容器本身时（例如无法访问主机的隔离环境），此选项非常有用。

- CPU 使用率按容器的 CPU 配额或 cpuset（如已设置）计算。此模式下不显示每个核心的使用率。
- 总内存为容器的内存限制；如未设置限制，则为主机的总内存。文件缓存计为缓存而非已用内存，共享内存和 tmpfs 则计为已用内存。`MEM_CALC` 不适用。
- 其他指标（包括交换空间）不受影响。如果无法读取 cgroup 数据，代理将回退到主机指标。

容器需要拥有独立的 cgroup 命名空间，这是 Docker 和 Podman 在 cgroup v2 上的默认设置。如果容器以 `--cgroupns=host`（Compose 中为 `cgroup: host`）运行，代理看到的是主机的根 cgroup，因此指标将涵盖整个主机，并会在启动时记录一条警告。

在 LXC 中，CPU 已自动使用 cgroup 统计。设置 `USE_CGROUP=true` 可使内存也使用 cgroup。

### `EXCLUDE_CONTAINERS` {#exclude-containers}

根据容器名称排除不需要监控的容器。支持使用 `*` 通配符的逗号分隔模式匹配。

示例

```bash
# 通过精确名称排除特定容器
EXCLUDE_CONTAINERS="test-web,test-api"

# 排除所有以 "test-" 开头的容器
EXCLUDE_CONTAINERS="test-*"

# 排除所有以 "-staging" 结尾的容器
EXCLUDE_CONTAINERS="*-staging"

# 排除中间包含特定模式的容器
EXCLUDE_CONTAINERS="*-temp-*"

# 多个模式（排除测试容器和预发布容器）
EXCLUDE_CONTAINERS="test-*,*-staging,dev-*"
```

## 已弃用

这些变量已被弃用，但为了向后兼容性仍会保留。

| 名称        | 默认值 | 描述 |
| ----------- | ------ | ---- |
| `AMD_SYSFS` | false  | 使用 AMD sysfs 接口代替 `rocm-smi` 获取 AMD GPU 数据。请改用 `GPU_COLLECTOR=amd_sysfs`。 |
| `PORT`      | 45876  | 已重命名为 `LISTEN`。 |

## 设置环境变量

### Docker

对于 Docker Compose，请在 `docker-compose.yml` 中使用 `environment` 或 `env_file` 属性（[说明](https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/)）。

对于 `docker run`，请使用 `-e`、`--env` 或 `--env-file` 标志（[说明](https://docs.docker.com/reference/cli/docker/container/run/#env)）。

### Windows

通过运行以下命令在 NSSM 中编辑服务。在 GUI 中向右滚动以查找环境变量。

```powershell
nssm edit beszel-agent
```

您也可以直接从命令行更改选项：

```powershell
nssm set beszel-agent AppEnvironmentExtra "+EXTRA_FILESYSTEMS=D:,E:"
```

完成后重启服务: `nssm restart beszel-agent`

### Homebrew

环境变量在 `~/.homebrew/services/beszel-agent.env` 中设置；如果设置了 `XDG_CONFIG_HOME`，则为 `$XDG_CONFIG_HOME/homebrew/services/beszel-agent.env`。每行一个 `KEY=value`：

```ini
KEY=ssh-ed25519 AAAA...
LISTEN=45876
EXTRA_FILESYSTEMS=sdb1,sdc1
```

- 值按原样使用。不要用引号括起来，`$PATH` 等变量也不会被展开。
- 以 `#` 开头的行为注释。
- 如果文件可被组或其他用户写入，Homebrew 会忽略它，因此请使用 `chmod 600` 设置权限。
- 使用 `sudo brew services` 启动的服务不会使用此文件。

编辑后重启服务: `brew services restart beszel-agent`

如果您的配置仍在 `~/.config/beszel/beszel-agent.env` 中，请参阅[从 henrygd/beszel tap 迁移](./agent-installation#homebrew-migration)。

### Systemd

服务配置文件通常位于 `/etc/systemd/system/beszel-agent.service`。在 `[Service]` 部分中直接编辑环境变量，使用 `Environment="KEY=VALUE"`，或使用 `EnvironmentFile=PATH` 定义的环境文件。

或者，您可以使用 `systemctl edit beszel` 或 `systemctl edit beszel-agent` 创建一个覆盖文件来修改配置（[说明](https://docs.fedoraproject.org/en-US/quick-docs/systemd-understanding-and-administering/#_modifying_existing_systemd_services)）。

您还可以使用 `KEY_FILE` 和 `TOKEN_FILE` 从受保护的文件中加载机密（参见 [issue #1627](https://github.com/henrygd/beszel/issues/1627)）。

编辑服务后，重新加载配置并重启：

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent # 对于 hub 使用 beszel
```

### 二进制直接执行

将环境变量作为命令行参数包含。例如：`MEM_CALC=htop ./beszel-agent`。
