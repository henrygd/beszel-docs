# エージェントインストール

エージェントは以下の方法でインストールできます: Docker / Podman、単一バイナリファイル、Homebrew パッケージ、WinGet / Scoop パッケージ、または Home Assistant アドオン。

::: tip
チェックの [Getting Started](./getting-started.md) ガイドを参照してください。Beszel を初めて設定する場合に役立ちます。
:::

## 必要な変数

- `KEY`: ハブに追加する際のシステム公開キー。
- `TOKEN`: エージェント認証に使用 (`/settings/tokens` 参照)。
- `HUB_URL`: アウトゴーイング WebSocket 接続に使用 (SSH 接続には不要)。

> More information is available on the [Security](/guide/security) and [Environment Variables](/guide/environment-variables) pages.

## Hubの使用

`docker-compose.yml` またはバイナリインストールコマンドは、ハブのウェブ UI でコピーして貼り付けるためのものです。

クリックの **Add System** ボタンでエージェントを手動で設定するか、ユニバーサルトークン (`/settings/tokens`) を使用してエージェントを接続できます（事前に設定する必要はありません）。

<a href="/image/add-system-install.png" target="_blank">
  <img src="/image/add-system-install.png" height="580" width="1043" alt="Add system dialog" />
</a>

## DockerまたはPodman

::: tip
事前構成済みの `docker-compose.yml` 内容はハブのウェブ UI で新規システム追加時にコピーできるため、ほとんどの場合手動で設定する必要はありません。
:::

::: code-group

```yaml [docker-compose.yml]
services:
  beszel-agent:
    image: henrygd/beszel-agent
    container_name: beszel-agent
    restart: unless-stopped
    network_mode: host
    volumes:
      - ./beszel_agent_data:/var/lib/beszel-agent
      - /var/run/docker.sock:/var/run/docker.sock:ro
      # monitor other disks / partitions by mounting a folder in /extra-filesystems
      # - /mnt/disk1/.beszel:/extra-filesystems/disk1:ro
    environment:
      LISTEN: 45876
      KEY: "<public key>"
      HUB_URL: "<hub url>"
      TOKEN: "<token>"
```

```bash [docker run]
docker run -d \
  --name beszel-agent \
  --network host \
  --restart unless-stopped \
  -v /var/run/docker.sock:/var/run/docker.sock:ro \
  -e KEY="<public key>" \
  -e HUB_URL="<hub url>" \
  -e TOKEN="<token>" \
  -e LISTEN=45876 \
  henrygd/beszel-agent:latest
```

```bash [podman run]
# Replace 1000 with your actual user ID if different.
podman run -d \
  --name beszel-agent \
  --user 1000 \
  --network host \
  --restart unless-stopped \
  -v /run/user/1000/podman/podman.sock:/run/user/1000/podman/podman.sock:ro \
  -e KEY="<public key>" \
  -e HUB_URL="<hub url>" \
  -e TOKEN="<token>" \
  -e LISTEN=45876 \
  docker.io/henrygd/beszel-agent:latest
```

:::

::: warning Rootless Docker / Podman
Rootless コンテナは多くのホストレベルリソースにアクセスできません。コンテナ統計は正しいソケットパスと cgroup 委任で取得できますが、温度センサー、ファン、バッテリー、GPU、ZFS、S.M.A.R.T.、systemd サービス監視は利用できないか追加設定が必要です。

必要に応じて、[バイナリエージェント](#binary) を systemd サービスとして実行することを検討してください。
:::

### なぜホストネットワークモード?

エージェントはホストのネットワークインターフェース統計を取得するために host ネットワークモードを使用する必要があります。これによりポートが自動的に公開されるので、必要に応じて環境変数でポートを変更してください。

ホストネットワーク統計が不要な場合は、compose ファイルから該当行を削除し、ポートを手動でマッピングしてください。

### ローカルエージェントへの接続

ローカルエージェントに接続する際、`localhost` は使用できません。コンテナは異なるネットワーク上にあるためです。推奨される接続方法は unix ソケットを使用することです。

<!-- @include: ./parts/hub-docker-instructions.md -->

## バイナリ {#binary}

Beszel は純粋な Go で記述されており、事前にビルドされたバイナリが利用できない場合でも簡単にコンパイル（またはクロスコンパイル）できます。

### 1. インストールスクリプト (Linux, FreeBSD)

::: warning Root privileges required
スクリプトは `beszel` ユーザーを作成し、サービスを設定してエージェントを再起動後も稼働させます。エージェントプロセス自体は root で実行されません。
:::

スクリプトは最新のバイナリをインストールし、必要に応じて自動的な毎日のアップデートを有効にします。

- `-k`: SSH キー（入力がない場合はインタラクティブに要求）
- `-p`: ポートまたはアドレス（デフォルト: 45876）
- `-t`: トークン（後方互換性用、オプション）
- `-url`: ハブ URL（オプション、後方互換性用）
- `-v`: バージョン（デフォルト: latest）
- `-u`: アンインストール
- `--auto-update`: 自動毎日アップデートの有効化/無効化（入力がない場合はインタラクティブ）
- `--china-mirrors`: 中国本土のネットワーク問題解消のため GitHub ミラーを使用

```bash
curl -sL https://get.beszel.dev -o /tmp/install-agent.sh && chmod +x /tmp/install-agent.sh && /tmp/install-agent.sh
```

### 2. 手動ダウンロードと開始 (Linux, FreeBSD, その他)

::: details Click to expand/collapse

#### バイナリ {#binary}のダウンロード

リリースページからサーバーの OS / アーキテクチャに合致した最新バイナリをダウンロードします。

```bash
curl -sL "https://github.com/henrygd/beszel/releases/latest/download/beszel-agent_$(uname -s)_$(uname -m | sed -e 's/x86_64/amd64/' -e 's/armv6l/arm/' -e 's/armv7l/arm/' -e 's/aarch64/arm64/').tar.gz" | tar -xz beszel-agent
```

#### エージェントの開始

`-h` を使用してすべてのオプションを確認できます。

```bash
./beszel-agent -key "<public key>" -token "<token>" -url "<hub url>"
```

#### エージェントの更新

```bash
./beszel-agent update
```

#### サービスの作成 (オプション)

システムに systemd がある場合は、エージェントを再起動後も稼働させるサービスを作成できます。

1. `/etc/systemd/system/beszel-agent.service` にサービスファイルを作成します。プレースホルダーは実際の設定に置き換えてください。`KEY_FILE` と `TOKEN_FILE` を使用して秘密鍵を保護されたファイルから読み込むことも可能です（[issue #1627](https://github.com/henrygd/beszel/issues/1627) 参照）。

```ini
[Unit]
Description=Beszel Agent Service
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=<path-to-binary>/beszel-agent
Environment="LISTEN=45876"
Environment="KEY=<public key>"
Environment="TOKEN=<token>"
Environment="HUB_URL=<hub url>"
# Environment="EXTRA_FILESYSTEMS=sdb"
Restart=on-failure
RestartSec=5
StateDirectory=beszel-agent

# Security/sandboxing settings
KeyringMode=private
LockPersonality=yes
NoNewPrivileges=yes
ProtectClock=yes
ProtectHome=read-only
ProtectHostname=yes
ProtectKernelLogs=yes
ProtectSystem=strict
RemoveIPC=yes
RestrictSUIDSGID=true

[Install]
WantedBy=multi-user.target
```

2. サービスを有効化し、開始します。

```bash
sudo systemctl daemon-reload
sudo systemctl enable beszel-agent.service
sudo systemctl start beszel-agent.service
```

:::

### 3. 手動コンパイルと開始 (すべてのプラットフォーム)

:::: details Click to expand/collapse

#### コンパイル

コンパイル方法は「[Compiling](/guide/compiling)」を参照してください。

#### エージェントの開始

`-h` を使用してすべてのオプションを確認できます。

```bash
./beszel-agent -key "<public key>" -token "<token>" -url "<hub url>"
```

#### エージェントの更新

```bash
./beszel-agent update
```

#### サービスの作成 (オプション)

システムに systemd がある場合は、エージェントを再起動後も稼働させるサービスを作成できます。

1. `/etc/systemd/system/beszel-agent.service` にサービスファイルを作成します。プレースホルダーは実際の設定に置き換えてください。`KEY_FILE` と `TOKEN_FILE` を使用して秘密鍵を保護されたファイルから読み込むことも可能です（[issue #1627](https://github.com/henrygd/beszel/issues/1627) 参照）。

```ini
[Unit]
Description=Beszel Agent Service
After=network-online.target
Wants=network-online.target

[Service]
ExecStart=<path-to-binary>/beszel-agent
Environment="LISTEN=45876"
Environment="KEY=<public key>"
Environment="TOKEN=<token>"
Environment="HUB_URL=<hub url>"
# Environment="EXTRA_FILESYSTEMS=sdb"
Restart=on-failure
RestartSec=5
StateDirectory=beszel-agent

# Security/sandboxing settings
KeyringMode=private
LockPersonality=yes
NoNewPrivileges=yes
ProtectClock=yes
ProtectHome=read-only
ProtectHostname=yes
ProtectKernelLogs=yes
ProtectSystem=strict
RemoveIPC=yes
RestrictSUIDSGID=true

[Install]
WantedBy=multi-user.target
```

2. サービスを有効化し、開始します。

```bash
sudo systemctl daemon-reload
sudo systemctl enable beszel-agent.service
sudo systemctl start beszel-agent.service
```

::::

## Homebrew (macOS, Linux)

エージェントは `homebrew-core` からインストールされ、`brew services` でサービスとして実行されます。Homebrew 6.0.15 以降が必要です。

環境変数は `~/.homebrew/services/beszel-agent.env` に設定します。ファイル形式は `KEY=ssh-ed25519 AAAA...` を参照してください。

ログは `$(brew --prefix)/var/log/beszel-agent.log` に出力されます。

### Homebrewインストールスクリプト

- `-k`: SSH キー（入力がない場合はインタラクティブに要求）
- `-p`: ポート（デフォルト: 45876）
- `-t`: トークン（オプション、後方互換性用）
- `-url`: ハブ URL（オプション、後方互換性用）
- `-h`: ヘルプ表示

```bash
curl -sL https://get.beszel.dev/brew -o /tmp/install-agent.sh && chmod +x /tmp/install-agent.sh && /tmp/install-agent.sh
```

### Homebrew手動インストール

値を環境ファイルに記述する際は引用符で囲まないでください。

```bash
mkdir -p ~/.homebrew/services
echo 'KEY=ssh-ed25519 AAAA...' > ~/.homebrew/services/beszel-agent.env
chmod 600 ~/.homebrew/services/beszel-agent.env
brew install beszel-agent
brew services start beszel-agent
```

### henrygd/beszelタップからの移行 {#homebrew-migration}

古いインストールは `henrygd/beszel` タップを使用し、`~/.config/beszel/beszel-agent.env` から設定を読み取ります。Homebrew-core バージョンはこのファイルを読まないため、再インストール後にエージェントが `no key provided` とログに出力することがあります。

移行するにはインストールスクリプトをオプションなしで実行してください。既存設定を変換し、タップ版を Homebrew-core 版に置き換えてサービスを再起動します。

```bash
curl -sL https://get.beszel.dev/brew -o /tmp/install-agent.sh && chmod +x /tmp/install-agent.sh && /tmp/install-agent.sh
```

手動で移行する手順:

```bash
mkdir -p ~/.homebrew/services
sed 's/"//g' ~/.config/beszel/beszel-agent.env > ~/.homebrew/services/beszel-agent.env
chmod 600 ~/.homebrew/services/beszel-agent.env
brew services stop beszel-agent
brew uninstall beszel-agent
brew untap henrygd/beszel
brew install beszel-agent
cp ~/.config/beszel/fingerprint "$(brew --prefix)/var/lib/beszel-agent/"
brew services start beszel-agent
```

## WinGet / Scoop (Windows) {#windows}

エージェントは `WinGet` と `Scoop` のパッケージとして利用可能です。

スクリプトは下記ツールを順に使用し、インストールが無い場合は両方をインストールします。

- `-Key`: SSH キー（入力がない場合はインタラクティブに要求）
- `-Port`: ポート（デフォルト: 45876）
- `-Url`: ハブ URL
- `-Token`: トークン
- `-InstallMethod`: "Auto", "WinGet", または "Scoop"
- `-ConfigureFirewall`: 着信ファイアウォールルールを追加

```powershell
& iwr -useb https://get.beszel.dev -OutFile "$env:TEMP\install-agent.ps1"; & Powershell -ExecutionPolicy Bypass -File "$env:TEMP\install-agent.ps1"
```

> The script's source code is available [on GitHub](https://github.com/henrygd/beszel/blob/main/supplemental/scripts/install-agent.ps1).

コミュニティ製 GUI アプリケーション:

- `vmhomelab/beszel-agent-installer`（Chocolatey 使用）
- `MiranoVerhoef/BeszelAgentManager`（WinGet 使用）

### 設定の編集

NSSM でサービスを編集するコマンド例:

```powershell
nssm edit beszel-agent
```

コマンドラインからもオプション変更可能:

```powershell
nssm set beszel-agent AppEnvironmentExtra "+EXTRA_FILESYSTEMS=D:,E:"
```

再起動: `nssm restart beszel-agent`

### ログ

ログは `C:\ProgramData\beszel-agent\logs` に保存されます。

### アップグレード

#### Scoop

```powershell
nssm stop beszel-agent; & scoop update beszel-agent; & nssm start beszel-agent
```

#### WinGet

[Upgrading with WinGet](/guide/upgrade-winget) を参照。

### アンインストール

#### Scoop

```powershell
nssm stop beszel-agent
nssm remove beszel-agent confirm
scoop uninstall beszel-agent
```

#### WinGet

```powershell
nssm stop beszel-agent
nssm remove beszel-agent confirm
winget uninstall henrygd.beszel-agent
```

## Home Assistant

Home Assistant のページを参照し、エージェントを Home Assistant アドオンとして設定してください。

## Synology NAS

Synology NAS の Docker 対応システムでエージェントをインストールできます。

古いシステムやシンプルな構成の場合は [Synology NAS Agent Package page](/guide/third-party-integrations/synology-package) を参照してください。
