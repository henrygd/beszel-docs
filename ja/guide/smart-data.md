# S.M.A.R.T. Monitoring の監視

Beszel は `smartctl` のデータを解析し、システムページに表示します。利用可能な場合に限ります。通常、これには拡張権限が必要です。

Linux では、Beszel は eMMC の摩耗/EOL インジケータと mdraid アレイのヘルスも報告します。

## 要件

サポートされる最小の `smartctl` バージョンは 7.0 です。

システムが互換性があるか確認するため、エージェントマシンに `smartmontools` をインストールし、バージョンを確認し、デバイスをスキャンしてください: {#install}

::: code-group

```bash [Debian/Ubuntu]
sudo apt install smartmontools
```

```bash [Fedora]
sudo dnf install smartmontools
```

```bash [Arch]
sudo pacman -S smartmontools
```

```bash [FreeBSD]
pkg install smartmontools
```

```bash [macOS]
brew install smartmontools
```

:::

```bash
smartctl -v | head -1
```

```bash
sudo smartctl --scan
```

## Docker エージェント

`:alpine` イメージに切り替え、以下の Docker Compose `.yml` に追加してください。デバイス名は実際のデバイス名に置き換えてください。

::: tip

この設定は rootless Docker / Podman では動作しない可能性があります。必要なデバイスアクセスと機能を付与できないためです。バイナリエージェントを使用してください。

:::

> Base イメージでない `beszel-agent-intel` や `beszel-agent-nvidia` なども動作し、`:alpine` は不要です。

```yaml
beszel-agent:
  image: henrygd/beszel-agent:alpine
  devices:
    - /dev/sda:/dev/sda
    - /dev/nvme0:/dev/nvme0
  cap_add:
    - SYS_RAWIO # 必要な S.M.A.R.T. データ
    - SYS_ADMIN # NVMe S.M.A.R.T. データに必要
```

::: tip ブロック/パーティションではなく、ベースのコントローラ名を指定

ここでは `sda` や `nvme0` を例に使用しており、`sda1` や `nvme0n1` ではありません。

:::

::: warning 一部の NVMe ドライブはネームスペースデバイスへのアクセスが必要

一部の NVMe ドライブは、名前空間デバイス (例: `/dev/nvme0n1`) 経由でアクセスしないと完全な S.M.A.R.T. 情報が報告されないことがあります。Docker では、名前空間デバイスをコントローラーパスにマッピングしてください:

```yaml
devices:
  - /dev/nvme0n1:/dev/nvme0
```

See [issue #1637](https://github.com/henrygd/beszel/issues/1637) を参照してください。

:::

## バイナリエージェント

`smartctl` がインストールされているか、以下の [インストール手順](#install) に従って確認してください。

Linux では、`smartctl` がディスクと通信するには特権が必要です:

- SATA/ATA via SG_IO には `CAP_SYS_RAWIO` が必要
- NVMe 管理パススルーには `CAP_SYS_ADMIN` が必要

### 推奨: systemd 環境機能

エージェントを systemd サービスとして実行する場合、プロセスではなくサービスに機能を追加してください。

1. サービスファイル (例: `/etc/systemd/system/beszel-agent.service`) の `[Service]` 以下に以下を追加:

```ini
AmbientCapabilities=CAP_SYS_RAWIO CAP_SYS_ADMIN
CapabilityBoundingSet=CAP_SYS_RAWIO CAP_SYS_ADMIN
```

2. 既存の `DeviceAllow` 行がある場合、ドライブ用の `DeviceAllow` ルールも追加:

```ini
DeviceAllow=/dev/sda r
DeviceAllow=/dev/nvme0 r
```

::: warning 一部の NVMe ドライブはネームスペースデバイスへのアクセスが必要

一部の NVMe ドライブは、名前空間デバイス (例: `/dev/nvme0n1`) 経由で完全な S.M.A.R.T. 情報が報告されます。systemd 設定では、名前空間デバイスへのアクセスも許可してください:

```ini
DeviceAllow=/dev/nvme0n1 r
```

参照: [issue #1637](https://github.com/henrygd/beszel/issues/1637)

:::

3. 再起動と実行:

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent
```

うまくいかない場合は、`beszel` ユーザーを `disk` グループに追加してみてください (#disk-group)。

### 代替: smartctl のファイル機能

systemd を使用しない、またはサービスを変更したくない場合は、`smartctl` バイナリに必要な機能を付与し、専用グループに制限できます。これによりエージェントユーザーは必要な権限だけで `smartctl` を実行できます。

```bash
# SATA (RAWIO) と NVMe (SYS_ADMIN) に必要な機能を付与
sudo setcap cap_sys_rawio,cap_sys_admin+ep "$(command -v smartctl)"

# 任意で専用グループに制限
sudo groupadd -r smartctl 2>/dev/null || true
sudo chgrp smartctl "$(command -v smartctl)"
sudo chmod 750 "$(command -v smartctl)"

# smartctl 実行ユーザーをグループに追加
sudo usermod -aG smartctl beszel
```

その後、エージェントを再起動してください。systemd ユニットが `NoNewPrivileges=yes` の場合、ファイル機能はエージェントに使用できません。

### FreeBSD

インストーラスクリプトはエージェントを `beszel` ユーザー (OpenBSD や pfSense では `daemon`) として実行します。

`smartctl` は CAM パススルーデバイス (`/dev/pass*` や `/dev/xpt0`) と NVMe コントローラーデバイス (`/dev/nvme*`) を通じて SATA と SAS ディスクにアクセスし、読み書きします。デフォルトでは root のみが実行できます。グループメンバーシップだけでは不十分で、devfs ルールで専用グループに読み書き権限を付与する必要があります。

1. `smartctl` グループを作成し、エージェントユーザーを追加:

   ```sh
   pw groupadd smartctl
   pw groupmod smartctl -m beszel
   ```

2. 既存の devfs ルールセットを確認:

   ```sh
   sysrc -n devfs_system_ruleset
   ```

3. `/etc/devfs.rules` にルールを追加 (ファイル内容、実行コマンドではない):

   ```ini
   [beszel_smart=100]
   add path 'pass*' mode 0660 group smartctl
   add path 'xpt0' mode 0660 group smartctl
   add path 'nvme*' mode 0660 group smartctl
   ```

   前のコマンドが何も出力しなかった場合は新しいルールセットを作成します。`[beszel_smart=100]` の番号は他のルールセットと重複しないようにしてください。

4. システムルールセットとして設定:

   ```sh
   sysrc devfs_system_ruleset="beszel_smart"
   ```

   前のコマンドがルールセット名を出力した場合は、そのセクションの最後に `add path` 行を追加し、`devfs_system_ruleset` は変更しないでください。既存の権限を置き換えると既存のデバイス権限が失われます。

5. ルールを適用しエージェントを再起動:

   ```sh
   service devfs restart
   service beszel-agent restart
   ```

::: warning
書き込み権限があると、グループのメンバーはディスクに生コマンドを送信できます。`smartctl` グループにエージェントユーザーのみ追加してください。

:::

### 権限の確認

デバイス名は `smartctl --scan` で確認し、エージェントユーザーとして `smartctl` が動作するかテストしてください:

::: code-group

```bash [Linux]
sudo -u beszel smartctl -H /dev/sda
sudo -u beszel smartctl -H /dev/nvme0
```

```sh [FreeBSD]
su -m beszel -c 'smartctl -H /dev/ada0'
su -m beszel -c 'smartctl -H /dev/nvme0'
```

各コマンドが権限エラーではなくヘルス評価を出力すれば、エージェントは S.M.A.R.T. データを読み取り可能です。終了コードに依存しないでください。`smartctl` はドライブにエラーが記録されていてもゼロ以外のコードを返すことがあります。

FreeBSD で権限エラーが続く場合は、ルールが適用されたか確認してください。デバイスはグループ `smartctl`、モード `crw-rw----` である必要があります:

```sh
ls -l /dev/xpt0 /dev/pass* /dev/nvme*
```

## Windows

0.16.0 以降、Windows エージェントパッケージに `smartctl` が含まれています。

動作しない場合は、手動で `smartmontools` をインストールしてください:

1. [SourceForge の smartmontools ページ](https://sourceforge.net/projects/smartmontools/files/) からダウンロード
2. 最新の Windows インストーラ (`.exe`) を実行
3. 管理者として実行
4. インストールウィザードを完了

インストール後、コマンドラインで `smartctl` がアクセス可能か確認:

```cmd
smartctl --version
```

### PATH への smartctl 追加

::: details クリックで展開/折りたたみ

コマンドが見つからない場合、smartmontools のインストールディレクトリをシステムの PATH 環境変数に追加する必要があります。

1. **システム環境変数の編集** ダイアログを開く:
   - `Win + R`、`sysdm.cpl`、Enter、[詳細] タブ
   - またはスタートメニューで「環境変数」を検索

2. **環境変数** をクリック

3. **システム変数** の **Path** を選択し **編集...**

4. **新規** をクリックし、smartmontools のインストールディレクトリを追加:

   ```
   C:\Program Files\smartmontools\bin
   ```

   ※パスは環境によって異なります。

5. 新しいコマンドプロンプトまたは PowerShell を開き、確認:

   ```cmd
   smartctl --version
   ```

:::

### デバイスのスキャン

`smartctl` が動作したら、利用可能なデバイスをスキャン:

```cmd
smartctl --scan
```

エージェントは Windows システムから S.M.A.R.T. データを収集できるはずです。

## トラブルシューティング

### 権限を設定してもコマンドに sudo が必要な場合

`smartctl` が権限設定（systemd の ambient capabilities またはファイル権限）後も失敗する場合、問題はデバイスの権限である可能性が高いです。`CAP_SYS_RAWIO` と `CAP_SYS_ADMIN` があっても、ユーザーはデバイスファイル自体への読み取りアクセスが必要です。

デバイスの権限を確認してください:

```bash
ls -l /dev/sda /dev/nvme0
```

通常、次のような表示になります:

```
brw-rw---- root disk /dev/sda      # ブロックデバイス、グループ読み取り可能
crw------- root root /dev/nvme0    # キャラクタデバイス、root のみ読み取り可能
```

#### ユーザーをディスクグループに追加 {#disk-group}

多くの Linux ディストリビューションには `disk` グループがあり、ディスクデバイスへのアクセスを提供します。beszel ユーザーをこのグループに追加してください:

```bash
sudo usermod -aG disk beszel
sudo systemctl restart beszel-agent
```

::: tip 注記 for NVMe デバイス
一部のシステムは NVMe キャラクタデバイス (`/dev/nvme0`) をモード `600`（所有者のみ）に設定します。SATA デバイスが `disk` グループで動作しても、NVMe S.M.A.R.T. が `disk` グループにユーザーを追加しても機能しない場合、以下の解決策を参照してください。
:::

#### NVMe デバイスの権限を調整

ユーザーを `disk` グループに追加しても NVMe デバイスにアクセスできない場合、デバイスのグループを `disk` に変更できます。

```bash
# 現在の権限を確認
ls -l /dev/nvme0

# NVMe デバイスを disk グループ所有に変更する udev ルールを作成
sudo tee /etc/udev/rules.d/99-smartctl-disk-group.rules > /dev/null << 'EOF'
# S.M.A.R.T. 監視のため NVMe デバイスを disk グループ所有に変更
KERNEL=="nvme[0-9]*", GROUP="disk", MODE="0660"
EOF

# udev ルールを再読み込み
sudo udevadm control --reload-rules
sudo udevadm trigger

# 新しい権限を確認（disk グループと 0660 モードになるはず）
ls -l /dev/nvme0

# エージェントを再起動
sudo systemctl restart beszel-agent
```

これによりグループ所有権が `disk` に、モードが `0660`（グループ読み取り可能）に変更されます。

::: warning 競合の可能性
システム上の他のソフトウェアが同じデバイス用の udev ルールを作成している場合、競合が発生する可能性があります。既存のルールは以下で確認できます:

```bash
grep -r "KERNEL.*nvme" /etc/udev/rules.d/
```

:::

udev ルールを削除するには:

```bash
sudo rm /etc/udev/rules.d/99-smartctl-disk-group.rules
sudo udevadm control --reload-rules
sudo udevadm trigger
```

## アラート

少なくとも 1 つの通知チャネルが設定され、ディスクが Beszel に S.M.A.R.T. データを報告している場合、障害は自動的に通知をトリガーします。この動作は現在設定できません。

ドライブが Beszel エージェントによる最初の検出で既に障害を報告している場合、アラートは発生しないことに注意してください。
