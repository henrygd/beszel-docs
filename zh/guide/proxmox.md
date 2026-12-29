# Proxmox VE

Beszel 可以监控 Proxmox VE 节点上的虚拟机和 LXC 容器。它会显示每个客户机的状态和资源使用情况，并为正在运行的客户机提供历史图表。

此功能要求中心和代理的版本均为 `0.22.0` 或更高。无需在客户机内安装任何软件。

## 工作原理 {#how-it-works}

代理使用 API 令牌从 Proxmox VE API 获取客户机数据。它只读取数据，因此无法启动、停止或更改客户机。

我们建议直接在 Proxmox 节点上运行代理，这样节点的指标及其客户机会显示在同一个系统页面上。每个代理只上报一个节点上的客户机。对于集群，请参阅[集群](#clusters)。

## 设置 {#setup}

### 1. 创建 API 令牌 {#create-token}

在 Proxmox 节点上以 root 身份运行以下命令。这些命令会创建 `beszel@pve` 用户和名为 `monitor` 的 API 令牌，并为两者授予内置的只读角色 `PVEAuditor`：

```bash
pveum user add beszel@pve
pveum acl modify / --users beszel@pve --roles PVEAuditor
pveum user token add beszel@pve monitor --privsep 1
pveum acl modify / --tokens 'beszel@pve!monitor' --roles PVEAuditor
```

复制第三条命令输出中的 `value`。这是令牌的密钥，只会显示一次。

::: tip 用户和令牌都需要该角色
使用 `--privsep 1` 时，令牌仅拥有同时授予令牌及其所属用户的权限。
:::

### 2. 配置代理 {#configure-agent}

在代理上设置 `PROXMOX_TOKEN`，格式为 `USER@REALM!TOKENID=SECRET`。对于上面创建的令牌，该值为 `beszel@pve!monitor=` 后接密钥。

::: code-group

```ini [二进制 (systemd)]
# 运行 `systemctl edit beszel-agent` 并添加：
[Service]
Environment="PROXMOX_TOKEN=beszel@pve!monitor=<secret>"
```

```yaml [docker-compose.yml]
services:
  beszel-agent:
    network_mode: host
    environment:
      PROXMOX_TOKEN: "beszel@pve!monitor=<secret>"
```

:::

Docker 示例使用主机网络，使代理可以通过 `https://localhost:8006` 访问 API。如果不使用主机网络，请将 [`PROXMOX_URL`](#configuration) 设置为节点的地址。

重启代理以应用更改。使用 systemd 时，运行：

```bash
systemctl restart beszel-agent
```

使用 Docker Compose 时，运行 `docker compose up -d` 重新创建容器。

客户机应在下次更新后显示在系统页面上，通常在一分钟内。

## 集群 {#clusters}

在每个需要监控其客户机的节点上安装代理，并将每个节点作为单独的系统添加到 Beszel。用户、令牌和权限在整个集群内共享，因此可以在所有节点上使用同一个令牌。

如果客户机迁移到另一个节点，它会在下次更新后显示在该节点对应的系统下。此前的图表历史仍保留在原系统中。

## 配置 {#configuration}

在代理上设置以下环境变量。只有 `PROXMOX_TOKEN` 是必需的。与[其他代理变量](./environment-variables#代理-agent)一样，可以添加 `BESZEL_AGENT_` 前缀。

| 名称 | 默认值 | 描述 |
| --- | --- | --- |
| `PROXMOX_TOKEN` | 未设置 | API 令牌，格式为 `USER@REALM!TOKENID=SECRET`。设置后启用 Proxmox 监控。 |
| `PROXMOX_URL` | `https://localhost:8006` | Proxmox VE API 的 URL。 |
| `PROXMOX_NODE` | 自动检测 | 要监控的节点名称，需与 Proxmox 中显示的名称一致。 |
| `PROXMOX_INSECURE_TLS` | `true` | 跳过 TLS 证书验证。设置为 `false` 可验证证书。 |

### 代理运行在其他机器上 {#remote-agent}

如果无法在节点上运行代理，请将 `PROXMOX_URL` 设置为节点的地址，例如 `https://192.168.1.10:8006`。客户机会显示在运行代理的机器的系统页面上，与该机器自身的指标一起显示。

默认情况下，代理监控响应其第一个 API 请求的节点。如果 `PROXMOX_URL` 可能连接到不同的节点（例如经过负载均衡器），请设置 `PROXMOX_NODE` 以指定要监控的节点。

### TLS 证书 {#tls}

Proxmox 默认使用自签名证书，因此除非设置 `PROXMOX_INSECURE_TLS=false`，否则代理不会验证证书。

::: warning 通过网络连接时请验证证书
如果不进行验证，能够拦截连接的人可能会窃取 API 令牌。如果 `PROXMOX_URL` 指向另一台机器，我们建议设置 `PROXMOX_INSECURE_TLS=false`。
:::

启用验证后，证书必须受运行代理的系统信任（如果使用 Docker，则须受容器信任），并且必须对 `PROXMOX_URL` 中的主机名或 IP 地址有效。[`CA_CERT_FILE`](./environment-variables#ca-cert-file) 仅适用于与中心的连接，不适用于 Proxmox。

## 显示内容 {#what-is-displayed}

- **客户机表格**：每个客户机的状态、CPU、内存、磁盘、网络和磁盘 I/O、运行时间以及标签。该表格显示在系统页面上。**Proxmox 客户机**（Proxmox Guests）页面列出所有系统的客户机；只要至少一个系统配置了 Proxmox，导航栏中就会显示该页面的链接。
- **图表**：系统页面上显示正在运行的客户机的 CPU、内存、网络和磁盘 I/O。
- **客户机详情**：点击客户机可查看其当前状态、备注和配置。在 Proxmox VE 9 及更高版本上，还可能包括压力阻塞信息（PSI）。

不包括模板。无法为单个客户机设置警报。

### 理解指标 {#metrics}

- **CPU** 是占节点 CPU 总量的百分比。Proxmox 显示的是占分配给该客户机的 CPU 的百分比，因此两者的数值通常不同。例如，在具有 16 个 CPU 线程的节点上，一个虚拟机占满其全部 4 个 vCPU 时，Beszel 显示 25%，Proxmox 显示 100%。
- **虚拟机的磁盘**是虚拟机所有磁盘的总大小，因为 Proxmox 不会报告虚拟机内部的已用空间。ISO 镜像、EFI 和 TPM 磁盘以及未使用的磁盘不计入总大小。更改可能需要约 10 分钟才会显示。
- **LXC 容器的磁盘**是根磁盘的已用空间和大小。不包括额外的挂载点。
- **网络和磁盘 I/O** 需要两次采样才能计算速率，因此初始值为零。Proxmox 大约每 10 秒更新一次客户机统计数据，因此实时图表不会每秒变化。

## 隐私 {#privacy}

::: warning 客户机详情可能包含敏感信息
所有能在 Beszel 中查看该系统的用户（包括只读用户）都可以看到其客户机的备注和配置。请勿在客户机备注中存储密码或其他机密信息。
:::

以下配置项通常包含凭据，因此代理在将配置发送到中心之前会将其移除：

- 容器环境变量（`env` 和 `lxc.environment*`）
- 自定义 QEMU 参数（`args`）

其他配置项不会被移除，请检查其中是否包含机密信息。请按照[设置步骤](#create-token)使用仅具有 `PVEAuditor` 角色的令牌，不要使用权限更高的令牌，例如 `root@pam` 令牌。

## 故障排除 {#troubleshooting}

如果 Beszel 显示以下消息之一，而不是客户机表格，请参阅相应部分：

- **Unable to get Proxmox guests from ...**（无法从……获取 Proxmox 客户机）：请参阅 [`Proxmox API unavailable`](#proxmox-api-unavailable)。
- **No guests found.**（未找到客户机。）：请参阅[客户机缺失](#missing-guests)。

要了解更多信息，请查看代理日志：

```bash
journalctl -u beszel-agent | grep -i proxmox
```

对于 Docker 代理，请使用 `docker logs beszel-agent 2>&1 | grep -i proxmox`。

默认情况下，代理只记录与 Proxmox 相关的问题，因此一切正常时看不到任何消息是正常现象。如果客户机没有显示且没有任何消息，请检查是否已设置 `PROXMOX_TOKEN`，以及是否已重启代理。

要获取更详细的信息，请设置 `LOG_LEVEL=debug`。之后每次成功更新都会记录 `Proxmox guests=`，后接发现的客户机数量。

### `Proxmox disabled` {#proxmox-disabled}

`PROXMOX_TOKEN` 或 `PROXMOX_URL` 无效，日志消息会指明是哪一个。请检查令牌是否包含用户、认证领域（realm）、令牌 ID 和密钥：`beszel@pve!monitor=<secret>`。

### `Proxmox API unavailable` {#proxmox-api-unavailable}

代理无法从 API 获取数据。请查看日志消息末尾的错误：

- **`401`**：令牌错误、已过期或已被删除。请检查 `PROXMOX_TOKEN`。
- **`connection refused` 或超时**：代理无法访问 API。请检查 `PROXMOX_URL`、防火墙，以及节点上的 `pveproxy` 服务是否正在运行。如果代理在 Docker 中运行且未使用主机网络，则 `localhost` 指的是容器本身，而不是节点。
- **证书错误**：证书不受信任或与 `PROXMOX_URL` 不匹配。请参阅 [TLS 证书](#tls)。

代理会持续重试，因此除非更改了其设置，否则无需重启。API 不可用期间，图表历史仍然可见。超过 10 分钟未更新的客户机会被每小时运行一次的清理任务从表格中移除，当代理能够再次获取数据时会重新显示。

### 客户机缺失 {#missing-guests}

首先检查令牌的权限。Proxmox 会直接省略令牌无权访问的客户机，而不是返回错误，因此日志中可能没有任何相关消息。如果日志显示 `Proxmox node CPU count unavailable`，则令牌很可能在 `/` 上没有 `PVEAuditor` 角色。

要查看令牌的权限，请在节点上运行：

```bash
pveum user token permissions beszel@pve monitor
```

输出中 `/` 路径下应包含 `VM.Audit` 和 `Sys.Audit`。如果没有，请重新运行[设置步骤](#create-token)中的两条 `pveum acl modify` 命令。

要查看令牌可以访问哪些客户机，请在节点上运行以下命令。请保留单引号，因为某些 shell 会将 `!` 视为特殊字符：

```bash
curl -k -H 'Authorization: PVEAPIToken=beszel@pve!monitor=<secret>' \
  'https://localhost:8006/api2/json/cluster/resources?type=vm'
```

如果列表中包含缺失的客户机，请检查它们的 `node` 值。代理只上报其所监控节点上的客户机。

### `No Proxmox resources found for node` {#no-resources-found}

代理使用的节点名称与 Proxmox 中的任何节点都不匹配。

如果已设置 `PROXMOX_NODE`，请确保它与 Proxmox 中显示的名称完全一致。否则，请[检查令牌是否具有 `PVEAuditor` 角色](#missing-guests)。如果没有该角色，代理无法检测节点名称，而会改用自身的主机名。修复权限后，请重启代理，以便重新检测节点名称。

如果名称仍然不正确，请设置 `PROXMOX_NODE`。

### `Cannot read Proxmox VM config` {#cannot-read-vm-config}

代理无法读取至少一个虚拟机的配置，因此显示的磁盘大小可能仅包含启动磁盘。即使有多个虚拟机受影响，此消息也只记录一次。请查看消息末尾的错误。如果是 `403`，请确保令牌具有 [`PVEAuditor` 角色](#create-token)。

### `Configuration unavailable` 与 `VM.Config.Options` {#vm-config-options}

容器详情中可能会在 `Configuration unavailable`（配置不可用）后显示类似以下的错误：

```text
403 Permission check failed (/vms/102, VM.Config.Options)
```

这是由一个影响设置了环境变量的容器的 [Proxmox 错误](https://github.com/proxmox/pve-container/commit/2b415bfe379f3fadb3fdd1e643a09e504fc7a049)导致的。只有配置和备注不可用，客户机的状态和指标仍然正常。

该错误已在 `pve-container` 6.1.16 中修复。要查看当前版本，请在节点上运行：

```bash
pveversion -v | grep pve-container
```

如果版本较旧，请更新节点。请勿通过为令牌授予 `VM.Config.Options` 权限来规避此错误，因为这样还会允许令牌更改客户机选项。
