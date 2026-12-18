# 追加ディスク

Beszel を使用してディスク、パーティション、またはリモートマウントを監視できます。

チャートは利用可能な場合はデバイスまたはパーティションの名前を使用し、ディレクトリ名にフォールバックします。ネットワークマウントされたドライブの I/O 統計は取得できません。

::: tip ZFS
ZFS プールとデータセットは自動的に監視されます — `EXTRA_FILESYSTEMS` に追加する必要はありません。ZFS マウントポイントを追加した場合、その使用量は `zfs list` から報告され、マウントされたファイルシステムのディスク統計 I/O 警告は表示されません。[ZFS モニタリング](./storage-pools#zfs) を参照してください。
:::

::: tip デバイス情報の取得
`lsblk -o NAME,KNAME,SIZE,TYPE,MOUNTPOINT` を使用してパーティションの名前とマウントポイントを確認してください。デバイスマッパーが報告する名前 (NAME) ではなく、カーネル名 (KNAME) を使用することが重要です。これにより、暗号化デバイスや論理ボリュームの I/O 統計報告の問題を解決できます。

問題がある場合は、エージェントの `LOG_LEVEL` を `debug` に設定し、`DEBUG Disk partitions` および `DEBUG Disk I/O diskstats` で始まるログを確認してください。
:::

## ルートディスク

`FILESYSTEM` 環境変数を設定して、ルートディスクの統計に使用するデバイス、パーティション、またはマウントポイントを上書きします。

カスタム表示名を二重アンダースコアで追加することもできます。例えば、`FILESYSTEM=sda__OS` はルートディスクの統計に `sda` を使用し、インターフェース上でディスクを「OS」として表示します。

追加ディスクの設定はデプロイ方法によって異なります。

## Docker エージェント

ターゲットファイルシステムのフォルダをコンテナの `/extra-filesystems` ディレクトリにマウントします。

```yaml
volumes:
  - /mnt/disk1/.beszel:/extra-filesystems/sdb1:ro
  # デバイスにカスタム名を付ける場合は二重アンダースコアを使用
  - /mnt/media/.beszel:/extra-filesystems/sdc1__Media:ro
```

::: tip
I/O が取得できないがディスク使用量は取得できる場合（暗号化デバイスで一般的）、マウントされたディレクトリ名で I/O に使用するデバイスを指定できます。これは `/proc/diskstats` のエントリである必要があります。詳細は [0.7.3 リリースノート](https://github.com/henrygd/beszel/releases/tag/v0.7.3) をご覧ください。
:::

## バイナリエージェント

`EXTRA_FILESYSTEMS` 環境変数に、監視するデバイス、パーティション、またはマウントポイントのカンマ区切りリストを設定します。例:

::: code-group

```bash [bash]
EXTRA_FILESYSTEMS="sdb,sdc1,mmcblk0,/mnt/network-share" KEY="..." ./beszel-agent
```

```ini [beszel-agent.service]
[Unit]
RequiresMountsFor=/mnt/ssd /mnt/media

[Service]
Environment="EXTRA_FILESYSTEMS=sdb,sdc1,mmcblk0,/mnt/network-share"
```

:::

Systemd を使用する場合、サービス設定は通常 `/etc/systemd/system/beszel-agent.service` にあります。

`RequiresMountsFor=` は systemd に列挙されたマウントポイントが開始されるのを待機させますが、マウント失敗でサービスが起動できなくなる危険なデフォルトです。

より安全な方法は、`RequiresMountsFor=` を省略し、エージェントに直接パスを監視させることです。順序が必要な場合は、`After=mnt-ssd.mount`（または対応するマウントユニット）を使用します。

サービス編集後は `systemctl daemon-reload` でユニットをリロードし、`systemctl restart beszel-agent` でサービスを再起動してください。

::: tip カスタム名
デバイスにカスタム名を付ける場合は二重アンダースコアを使用できます。例えば、`sdc1__Jellyfin Media`。これでチャート上のデバイス名は「Jellyfin Media」になります。
:::

## Windows エージェント

`EXTRA_FILESYSTEMS` 環境変数に、監視するドライブ文字のカンマ区切りリストを設定します。例:

```dotenv
EXTRA_FILESYSTEMS="D:,E:,F:"
```

以下の手順はエージェントを Windows サービスとして NSSM で実行する場合を想定しています。

### CLI

```powershell
nssm set beszel-agent AppEnvironmentExtra "+EXTRA_FILESYSTEMS=D:,E:,F:"
```

### GUI

```powershell
nssm edit beszel-agent
```

[Environment] タブで変数を追加します:

```
EXTRA_FILESYSTEMS=D:,E:,F:
```

[Edit service] をクリックし、サービスを再起動して変更を適用します:

```powershell
nssm restart beszel-agent
```
