# GPU モニタリング

Beszel は様々な GPU ベンダーおよびプラットフォームの GPU 使用率、温度、メモリ、電力消費を監視できます。

## 自動検出

エージェントは自動的に利用可能な GPU 監視ツールを検出し、システムに最適なものを選択します。この動作は `GPU_COLLECTOR` 環境変数を使用して上書きできます。

## 環境変数

| 変数         | 説明                                                               |
| :----------- | :---------------------------------------------------------------- |
| `GPU_COLLECTOR` | 使用するコレクタのカンマ区切りリスト（例: `nvml,amd_sysfs`）。 |
| `SKIP_GPU`      | `true` に設定してすべての GPU 監視を無効にします。                        |

### 利用可能なコレクタ

| コレクタ       | 説明                                                                |
| :-------------- | :------------------------------------------------------------------- |
| `nvml`          | NVIDIA Management Library。                                           |
| `nvidia-smi`    | NVIDIA System Management Interface（デフォルト）。                   |
| `amd_sysfs`     | AMD GPU の直接 sysfs 監視。                                          |
| `rocm-smi`      | ROCm System Management Interface（インストールされている場合のデフォルト）。 |
| `intel_sysfs`   | Linux 上の Intel GPU の直接 sysfs 監視（限定的なメトリクス）。       |
| `intel_gpu_top` | Intel GPU 監視。                                                    |
| `tegrastats`    | NVIDIA Jetson 監視（NVIDIA Jetson のデフォルト）。                    |
| `nvtop`         | マルチベンダー。`nvtop` 3.3.2+ が必要。他と組み合わせることはできません。 |
| `macmon`        | macOS GPU 監視（Apple Silicon、実験的）。                             |
| `powermetrics`  | macOS GPU 監視（Apple Silicon、sudo 必要、実験的）。                  |

## NVIDIA GPU {#nvidia}

利用可能なコレクタ: `nvidia-smi` (デフォルト), `nvml`, `nvtop`.

### 推奨: NVML

NVML 統合により、アイドル時に GPU を省電力モード (RTD3) にでき、`nvidia-smi` が妨げることがあります。

有効にするには、`GPU_COLLECTOR=nvml` と設定します。

### Docker エージェント

ホストシステムに NVIDIA Container Toolkit がインストールされていることを確認してください。

`henrygd/beszel-agent-nvidia` を使用し、`docker-compose.yml` に以下の `deploy` ブロックを追加します。

```yaml
beszel-agent:
  image: henrygd/beszel-agent-nvidia
  deploy:
    resources:
      reservations:
        devices:
          - driver: nvidia
            count: all
            capabilities:
              - utility
```

### Slim イメージバリアント {#nvidia-slim}

Slim イメージは distroless ベースを使用し、シェル、パッケージマネージャ、`nvidia-smi` を同梱しません。

ホストシステムの NVIDIA Container Toolkit が、`nvidia-smi` と `nvml` に必要な NVIDIA ユーティリティとドライバコンポーネントをコンテナにマウントします。

上記と同じ NVIDIA Container Toolkit 設定で `henrygd/beszel-agent-nvidia:slim` を使用します。

### Binary エージェント {#nvidia-binary}

サービス設定でデバイスへのアクセスを許可する必要がある場合があります。詳細は [discussion #563](https://github.com/henrygd/beszel/discussions/563#discussioncomment-12230389) を参照してください。

```ini
[Service]
DeviceAllow=/dev/nvidiactl rw
DeviceAllow=/dev/nvidia0 rw
# 複数の GPU がある場合はすべて許可してください
DeviceAllow=/dev/nvidia1 rw
DeviceAllow=/dev/nvidia2 rw
```

```bash
systemctl daemon-reload
systemctl restart beszel-agent
```

## NVIDIA Jetson {#nvidia-jetson}

Binary エージェントは `tegrastats` を使用して自動的に動作するはずです。

### Docker エージェント

Docker エージェントはカスタムイメージと `tegrastats` のバインドマウントが必要です。

#### 1. カスタム Dockerfile の作成

`docker-compose.yml` と同じディレクトリに `Dockerfile` を作成します。

```dockerfile
FROM frolvlad/alpine-glibc:latest

COPY --from=henrygd/beszel-agent:latest /agent /agent
RUN chmod +x /agent

ENTRYPOINT ["/agent"]
```

#### 2. Docker Compose の更新

カスタムイメージを使用し、`tegrastats` をバインドマウントするよう `docker-compose.yml` を更新します。

```yaml
beszel-agent:
  build: .
  volumes:
    - /usr/bin/tegrastats:/usr/bin/tegrastats:ro
```

詳細は [discussion #1600](https://github.com/henrygd/beszel/discussions/1600) を参照してください。

## AMD GPU {#amd}

利用可能なコレクタ: `amd_sysfs`, `nvtop`, `rocm-smi` (非推奨)。

### 推奨: `amd_sysfs` (Linux)

Beszel は sysfs 経由で AMD GPU を直接監視でき、`rocm-smi` より効率的です。

`rocm-smi` がインストールされているが sysfs を使用する場合は `GPU_COLLECTOR=amd_sysfs` と設定します。

### `rocm-smi` (非推奨)

Beszel は `rocm-smi` を使用して AMD GPU を監視することもできます。これはシステム上で利用できる必要があります。`rocm-smi` は非推奨で、将来のリリースで削除される可能性があります。

`rocm-smi` が `beszel-agent` を実行するユーザーの `PATH` にない場合は、`/usr/local/bin` にシンボリックリンクを作成します。

```bash
sudo ln -s /opt/rocm/bin/rocm-smi /usr/local/bin/rocm-smi
```

## Intel GPU {#intel}

利用可能なコレクタ: `intel_sysfs`、`intel_gpu_top`、`nvtop`。

### Intel Arc / Xe ドライバー

Xe カーネルドライバーを使用する Intel GPU は `nvtop` を通じてサポートされます。Beszel は Xe システムで自動的に `intel_gpu_top` をスキップし、利用可能な場合は `nvtop` を使用します。

`nvtop` は Xe における GPU 使用率、温度、電力、メモリ指標を提供します。Docker では、GPU 利用のためにエージェントサービスに `pid: host` を追加してください。これがない場合、利用率は 0% と報告されますが、温度、電力、メモリは利用可能です。

### `intel_sysfs`

Linux では、`intel_sysfs` は互換性のある Intel DRM hwmon エネルギーカウンターが利用可能な場合に自動的に検出されます。ユーザースペースツールへの依存はありませんが、指標の可用性はカーネルが sysfs を通じて公開するものに限られ、ドライバーやハードウェアによって異なります。

Xe では、`intel_sysfs` は hwmon 属性が利用可能な場合に電力と温度を報告できますが、GPU 使用率とメモリ使用は公開されません。より完全な Xe 監視には `nvtop` を使用してください。

`GPU_COLLECTOR=intel_sysfs` で sysfs コレクタを明示的に選択できます。

### `intel_gpu_top`

`intel_gpu_top` は i915 ドライバーを使用する Intel GPU に対応していますが、Xe ドライバーには対応していません。このコレクタではシステムあたり 1 つの Intel GPU のみがサポートされます。

### Docker エージェント {#intel-docker}

`henrygd/beszel-agent-intel` イメージを使用してください。

Xe / Intel Arc の場合、`nvtop` を通じて GPU 利用を有効にするために `pid: host` を追加してください:

```yaml
beszel-agent:
  image: henrygd/beszel-agent-intel
  pid: host
  devices:
    - /dev/dri:/dev/dri
```

i915 の `intel_gpu_top` の場合、`CAP_PERFMON` を追加し、GPU デバイスを公開してください:

```yaml
beszel-agent:
  image: henrygd/beszel-agent-intel
  cap_add:
    - CAP_PERFMON
  devices:
    - /dev/dri/card0:/dev/dri/card0
```

GPU の名前は `ls /dev/dri` で確認してください:

```bash
ls /dev/dri
```

### バイナリ エージェント {#intel-binary}

`intel_gpu_top` または `nvtop` の場合、適切なツールをインストールしてください。`intel_sysfs` はこれらのツールを必要としません。

::: code-group

```bash [Debian / Ubuntu]
sudo apt install intel-gpu-tools
```

```bash [Arch]
sudo pacman -S intel-gpu-tools
```

:::

エージェントを root 以外で実行する場合、`intel_gpu_top` または `nvtop` バイナリに `cap_perfmon` 機能を設定してください:

```bash
sudo setcap cap_perfmon=ep /usr/bin/intel_gpu_top
sudo setcap cap_perfmon=ep /usr/bin/nvtop
```

systemd サービスとして実行する場合、`beszel-agent` サービスに `CAP_PERFMON` 環境機能を追加してください [環境変数の追加](./environment-variables.md#systemd):

```ini
[Service]
AmbientCapabilities=CAP_PERFMON
CapabilityBoundingSet=CAP_PERFMON
```

既に `S.M.A.R.T. データ`([smart-data](./smart-data)) や `ネットワークモニター`([network-monitors](./network-monitors)) 用に設定している場合は、重複エントリを追加せず、同じ行にすべての機能を列挙してください。環境機能が `CapabilityBoundingSet` に欠けているとサイレントにドロップされます。

```ini
AmbientCapabilities=CAP_SYS_RAWIO CAP_SYS_ADMIN CAP_PERFMON
CapabilityBoundingSet=CAP_SYS_RAWIO CAP_SYS_ADMIN CAP_PERFMON
```

### トラブルシューティング {#intel-troubleshooting}

`intel_gpu_top` コマンドを個別にテストするには:

```bash
# docker
docker exec -it beszel-agent intel_gpu_top -s 3000 -l
# バイナリ
sudo -u beszel intel_gpu_top -s 3000 -l
```

#### デバイス名の指定

GPU が複数ある場合や `intel_gpu_top` が特定のデバイスを必要とする場合は、`INTEL_GPU_DEVICE` 環境変数を使用してください。

```dotenv
INTEL_GPU_DEVICE=drm:/dev/dri/card0
```

これは `intel_gpu_top -s 3000 -l -d drm:/dev/dri/card0` を実行するのと同等です。

#### カーネルパラメータ `perf_event_paranoid` を下げる

`perf_event_paranoid` カーネルパラメータの値を下げる必要がある場合があります:

```bash
sudo sysctl kernel.perf_event_paranoid=2
```

詳細は [issue #1150](https://github.com/henrygd/beszel/issues/1150) または [issue #1203](https://github.com/henrygd/beszel/issues/1203) を参照してください。

再起動後も永続的にするには、sysctl 設定に追加してください:

```bash
echo "kernel.perf_event_paranoid=2" | sudo tee /etc/sysctl.d/99-intel-gpu-beszel.conf
sudo sysctl --system
```

## Apple Silicon (macOS) {#apple}

Apple Silicon の GPU 監視は実験的であり、明示的に `GPU_COLLECTOR` 値を設定することでオプトインが必要です。フィードバックは歓迎され、[issue #1746](https://github.com/henrygd/beszel/issues/1746) に残すことができます。

### 推奨: `macmon`

`macmon` はルート権限を必要としないため推奨されます。有効化するには、`macmon` がインストールされていることを確認し、`GPU_COLLECTOR=macmon` と設定します。

エージェントがサービスとして実行される場合、デフォルトの `PATH` に `macmon` が見つからないことがあります。Homebrew サービスの場合、以下の行を [env file](./environment-variables#homebrew) に追加します。`$PATH` はそこで展開されないため、ディレクトリを個別に列挙します。

```ini
PATH=/opt/homebrew/bin:/usr/bin:/bin:/usr/sbin:/sbin
```

```bash
brew install macmon
```

`macmon` の詳細については [vladkens/macmon](https://github.com/vladkens/macmon) を参照してください。

### `powermetrics`

`powermetrics` は macOS に組み込まれていますが、エージェントを `sudo` で実行する必要があります。

有効化するには、`GPU_COLLECTOR=powermetrics` と設定します。
