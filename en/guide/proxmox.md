# Proxmox VE

Beszel can monitor the virtual machines and LXC containers on your Proxmox VE nodes. It shows the status and resource usage of each guest, with historical charts for running guests.

This requires version `0.22.0` or later of both the hub and agent. You don't need to install anything in the guests.

## How it works

The agent gets guest data from the Proxmox VE API using an API token. It only reads data, so it can't start, stop, or change guests.

We recommend running the agent on the Proxmox node itself, so that the node's metrics and its guests appear on the same system page. Each agent only reports the guests on one node. For a cluster, see [Clusters](#clusters).

## Setup

### 1. Create an API token {#create-token}

Run these commands as root on the Proxmox node. They create a `beszel@pve` user and an API token named `monitor`, and give both the built-in read-only `PVEAuditor` role:

```bash
pveum user add beszel@pve
pveum acl modify / --users beszel@pve --roles PVEAuditor
pveum user token add beszel@pve monitor --privsep 1
pveum acl modify / --tokens 'beszel@pve!monitor' --roles PVEAuditor
```

Copy the `value` from the output of the third command. This is the token's secret, and it's only shown once.

::: tip Both the user and the token need the role
With `--privsep 1`, the token only has permissions that are granted to both the token and its user.
:::

### 2. Configure the agent {#configure-agent}

Set `PROXMOX_TOKEN` on the agent in the format `USER@REALM!TOKENID=SECRET`. For the token above, this is `beszel@pve!monitor=` followed by the secret.

::: code-group

```ini [Binary (systemd)]
# Run `systemctl edit beszel-agent` and add:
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

The Docker example uses host networking so that the agent can reach the API at `https://localhost:8006`. Without it, set [`PROXMOX_URL`](#configuration) to the node's address.

Restart the agent to apply the change. With systemd, run:

```bash
systemctl restart beszel-agent
```

With Docker Compose, run `docker compose up -d` to recreate the container.

The guests should appear on the system page after the next update, usually within a minute.

## Clusters

Install an agent on each node whose guests you want to monitor, and add each node to Beszel as a separate system. Users, tokens, and permissions are shared across the cluster, so you can use the same token on every node.

If a guest moves to another node, it appears under that node's system after the next update. Its earlier chart history stays with the original system.

## Configuration

Set these environment variables on the agent. Only `PROXMOX_TOKEN` is required. As with [other agent variables](./environment-variables#agent), you can add the `BESZEL_AGENT_` prefix.

| Name | Default | Description |
| --- | --- | --- |
| `PROXMOX_TOKEN` | unset | API token in the format `USER@REALM!TOKENID=SECRET`. Enables Proxmox monitoring. |
| `PROXMOX_URL` | `https://localhost:8006` | URL of the Proxmox VE API. |
| `PROXMOX_NODE` | detected | Name of the node to monitor, as shown in Proxmox. |
| `PROXMOX_INSECURE_TLS` | `true` | Skip TLS certificate verification. Set to `false` to verify the certificate. |

### Agent on another machine {#remote-agent}

If you can't run the agent on the node, set `PROXMOX_URL` to the node's address, such as `https://192.168.1.10:8006`. The guests appear on the system page of the machine running the agent, alongside that machine's own metrics.

By default, the agent monitors the node that responds to its first API request. If `PROXMOX_URL` can connect to different nodes, such as through a load balancer, set `PROXMOX_NODE` to choose which one to monitor.

### TLS certificates {#tls}

Proxmox uses a self-signed certificate by default, so the agent doesn't verify certificates unless you set `PROXMOX_INSECURE_TLS=false`.

::: warning Verify the certificate when connecting over a network
Without verification, someone who can intercept the connection could steal the API token. If `PROXMOX_URL` points to another machine, we recommend setting `PROXMOX_INSECURE_TLS=false`.
:::

With verification on, the certificate must be trusted by the system running the agent (or by the container, if you use Docker). It must also be valid for the hostname or IP address in `PROXMOX_URL`. [`CA_CERT_FILE`](./environment-variables#ca-cert-file) only applies to the hub connection, not to Proxmox.

## What is displayed

- **Guests table**: each guest's status, CPU, memory, disk, network and disk I/O, uptime, and tags. It's shown on the system page. The **Proxmox Guests** page lists guests from all your systems, and its link appears in the navigation once Proxmox is configured on at least one of them.
- **Charts**: CPU, memory, network, and disk I/O for running guests, on the system page.
- **Guest details**: click a guest to see its current status, notes, and configuration. On Proxmox VE 9 and later, this can also include pressure stall information.

Templates are not included. Alerts aren't available for individual guests.

### Understanding the metrics {#metrics}

- **CPU** is a percentage of the node's total CPU. Proxmox shows a percentage of the CPUs assigned to the guest, so the numbers usually differ. For example, a VM using all 4 of its vCPUs on a node with 16 CPU threads shows 25% in Beszel and 100% in Proxmox.
- **Disk for VMs** is the total size of the VM's disks, because Proxmox doesn't report how much space is used inside a VM. ISO images, EFI and TPM disks, and unused disks don't count toward the total. Changes can take around 10 minutes to appear.
- **Disk for LXC containers** is the used space and size of the root disk. Additional mount points aren't included.
- **Network and disk I/O** need two samples to calculate a rate, so they start at zero. Proxmox updates guest stats about every 10 seconds, so real-time charts don't change every second.

## Privacy

::: warning Guest details may contain sensitive information
Everyone who can view the system in Beszel can see its guests' notes and configuration, including read-only users. Don't store passwords or other secrets in guest notes.
:::

The agent removes these options from the configuration before sending it to the hub, because they often contain credentials:

- Container environment variables (`env` and `lxc.environment*`)
- Custom QEMU arguments (`args`)

Other options are not removed, so check that they don't contain secrets. Use a token with only the `PVEAuditor` role, as in the [setup steps](#create-token), instead of one with more permissions, such as a `root@pam` token.

## Troubleshooting

If Beszel shows one of these messages instead of the guests table, see the matching section:

- **Unable to get Proxmox guests from ...**: see [`Proxmox API unavailable`](#proxmox-api-unavailable).
- **No guests found.**: see [Guests are missing](#missing-guests).

For more information, check the agent logs:

```bash
journalctl -u beszel-agent | grep -i proxmox
```

For the Docker agent, use `docker logs beszel-agent 2>&1 | grep -i proxmox`.

By default, the agent only logs Proxmox problems, so it's normal to see no messages when everything is working. If guests don't appear and there are no messages, check that `PROXMOX_TOKEN` is set and that you restarted the agent.

For more detail, set `LOG_LEVEL=debug`. Each successful update then logs `Proxmox guests=` followed by the number of guests found.

### `Proxmox disabled`

`PROXMOX_TOKEN` or `PROXMOX_URL` is invalid. The log message says which. Check that the token includes the user, realm, token ID, and secret: `beszel@pve!monitor=<secret>`.

### `Proxmox API unavailable`

The agent couldn't get data from the API. Check the error at the end of the log message:

- **`401`**: the token is wrong, expired, or was deleted. Check `PROXMOX_TOKEN`.
- **`connection refused` or a timeout**: the agent can't reach the API. Check `PROXMOX_URL`, your firewall, and whether the `pveproxy` service is running on the node. If the agent runs in Docker without host networking, `localhost` is the container, not the node.
- **Certificate error**: the certificate isn't trusted or doesn't match `PROXMOX_URL`. See [TLS certificates](#tls).

The agent keeps retrying, so you don't need to restart it unless you change its settings. While the API is unavailable, chart history stays visible. Guests that haven't been updated for more than 10 minutes are removed from the table by an hourly cleanup, and come back once the agent can get data again.

### Guests are missing {#missing-guests}

First, check the token's permissions. Proxmox leaves out guests that the token can't access instead of returning an error, so there may be nothing in the logs. If the logs say `Proxmox node CPU count unavailable`, the token probably doesn't have the `PVEAuditor` role on `/`.

To see the token's permissions, run this on the node:

```bash
pveum user token permissions beszel@pve monitor
```

The output should include `VM.Audit` and `Sys.Audit` for the `/` path. If it doesn't, run both `pveum acl modify` commands from the [setup steps](#create-token) again.

To see which guests the token can access, run this command on the node. Keep the single quotes, because some shells treat `!` as a special character:

```bash
curl -k -H 'Authorization: PVEAPIToken=beszel@pve!monitor=<secret>' \
  'https://localhost:8006/api2/json/cluster/resources?type=vm'
```

If the list includes the missing guests, check their `node` value. The agent only reports guests on the node it monitors.

### `No Proxmox resources found for node`

The node name that the agent is using doesn't match any node in Proxmox.

If `PROXMOX_NODE` is set, make sure it's the exact name shown in Proxmox. Otherwise, [check that the token has the `PVEAuditor` role](#missing-guests). Without it, the agent can't detect the node's name and uses its own hostname instead. After fixing the permissions, restart the agent so it can detect the name again.

If the name is still wrong, set `PROXMOX_NODE`.

### `Cannot read Proxmox VM config`

The agent couldn't read the configuration of at least one VM, so the disk size shown may only include the boot disk. This message is only logged once, even if it affects more than one VM. Check the error at the end of the message. If it's a `403`, make sure the token has the [`PVEAuditor` role](#create-token).

### `Configuration unavailable` with `VM.Config.Options` {#vm-config-options}

A container's details may show an error like this:

```text
403 Permission check failed (/vms/102, VM.Config.Options)
```

This is caused by a [Proxmox bug](https://github.com/proxmox/pve-container/commit/2b415bfe379f3fadb3fdd1e643a09e504fc7a049) that affects containers with environment variables set. Only the configuration and notes are unavailable. The guest's status and metrics still work.

The bug is fixed in `pve-container` 6.1.16. To check your version, run this on the node:

```bash
pveversion -v | grep pve-container
```

If your version is older, update the node. Don't give the token the `VM.Config.Options` permission to work around the bug, because that would also allow it to change guest options.
