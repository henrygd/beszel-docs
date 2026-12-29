# パッケージ更新

Beszel は各 Linux システムの保留中のパッケージ更新数を **Updates** 列のシステムテーブルに表示します。システムページでは各パッケージを現在のバージョンと利用可能なバージョンと共に一覧表示します。

カウント横のドットは状態を示します:

- 赤: 少なくとも 1 つのセキュリティ更新が保留中。
- 黄: 更新が保留中で、セキュリティ更新ではない。
- 緑: システムが最新。

## 仕組み

エージェントはシステムのパッケージマネージャーを検出し、どのパッケージがアップグレード可能かを尋ねます。チェックはバックグラウンドで実行されるため、他のメトリクスの遅延を招きません。

デフォルトではチェックは毎時間実行されます。[`PACKAGE_UPDATES_INTERVAL`](./environment-variables) を `30m` や `6h` のような期間に設定して変更するか、`0` にしてパッケージ更新チェックを無効にします。

エージェントはパッケージをインストールしません。多くのパッケージマネージャーは既存のシステムメタデータを使用しますが、Arch と Void はリポジトリメタデータを最大 12 時間ごとに更新します。Arch は `checkupdates` を維持して別個のパッケージデータベースを管理し、Void は `xbps-install -Mun` を使用します。

パッケージ更新は Linux のバイナリエージェントでのみチェックされます。Docker エージェントはこれをスキップします。コンテナのパッケージはホストのものではないためです。

## 対応ディストリビューション

| ディストリビューション | パッケージマネージャー | セキュリティ更新 | メタデータの更新元 |
| --- | --- | --- | --- |
| Debian, Ubuntu | apt | Per パッケージ | `apt-daily.timer` (デフォルトで有効) または `apt update` |
| Fedora, RHEL, Rocky, Alma | dnf | Per パッケージ | `dnf-makecache.timer` または `dnf makecache` |
| openSUSE, SLES | zypper | カウントのみ | `zypper refresh` |
| Arch と派生 | checkupdates (pacman-contrib) | 利用不可 | `checkupdates` (12時間ごと) |
| Alpine | apk | 利用不可 | `apk update` |
| Void Linux | xbps | 利用不可 | `xbps-install -Mun` (12時間ごと) |

### Debian と Ubuntu

更新はシミュレートされたアップグレード (`apt-get -s dist-upgrade`) から取得されます。`-security` リポジトリのパッケージはセキュリティ更新としてマークされます。

APT のパッケージリストは定期的に更新して更新が表示されるようにします。`apt-daily.timer` が有効で自動パッケージリスト更新が設定されているか確認するか、定期的に `apt update` を実行します。

### Fedora, RHEL, Rocky と Alma

更新はローカルメタデータキャッシュに対する `dnf check-update` から取得されます。セキュリティ更新はリポジトリのアドバイザリからマークされます。

`dnf-makecache.timer` はキャッシュを最新に保ちますが、最小構成やコンテナイメージでは無効になることがあります。更新が全く表示されない場合は `systemctl status dnf-makecache.timer` で確認します。

RHEL 系ディストリビューション (dnf4) では、エージェントサービスは書き込み可能な `/var/tmp` を必要とします。[Systemd service](#systemd-サービス) を参照。

### openSUSE と SLES

更新は `zypper list-updates` から取得されます。セキュリティパッチはカウントされますが、zypper は個別パッケージにリンクしないため、システムページのリストにセキュリティフラグはありません。

エージェントサービスは書き込み可能な `/var/tmp` を必要とします。[Systemd service](#systemd-サービス) を参照。

### Arch

更新は `pacman-contrib` パッケージの `checkupdates` を使用してチェックされ、インストールが必要です。

`checkupdates` はパッケージ同期データベースの別コピーを維持し、Beszel がシステムのパッケージデータベースを変更したりパッケージをインストールしたりせずに利用可能な更新を検出できるようにします。

エージェントは別データベースを最大 12 時間ごとに更新します。更新間のチェックはキャッシュデータを使用します。セキュリティ更新の分類は Arch では利用不可です。

### Alpine

更新はローカルパッケージインデックスに対する `apk -u list` から取得され、ローカルパッケージインデックスを更新する `apk update` が担当します。

## Systemd サービス

インストールスクリプトは `ProtectSystem=strict` でエージェントを `beszel` ユーザーとして実行し、ファイルシステムのほとんどを読み専用にします。RHEL 系ディストリビューションの dnf と SLES の zypper は一時ファイルを `/var/tmp` に書き込む必要があるため、サービスには `PrivateTmp=yes` が追加されます:

```ini
[Service]
PrivateTmp=yes
```

インストールスクリプトは新しいインストールにこれを追加します。既存のインストールではインストールスクリプトを再実行するか `systemctl edit beszel-agent` で追加し、エージェントを再起動します。

### Void Linux

更新は `xbps-install -Mun` を使用してチェックされ、リポジトリメタデータを更新しパッケージをインストールせずにシミュレートされたアップグレードを行います。インストール済みバージョンは `xbps-query -l` から取得されます。

エージェントはリポジトリメタデータを最大 12 時間ごとに更新します。更新間のチェックはキャッシュされた更新リストを使用し、アップグレードまたは削除されたパッケージは除外します。

セキュリティ更新の分類は Void Linux では利用不可です。

## トラブルシューティング

Updates 列が空のままの場合、`LOG_LEVEL=debug` に設定しエージェントログを確認します:

```bash
journalctl -u beszel-agent | grep -i "package updates"
```

- `Package updates manager=...` はパッケージマネージャーが検出されたことを示します。この行が欠けている場合、ディストリビューションがサポート外か、エージェントがコンテナ内で実行されています。
- `Package updates check failed err=...` はパッケージマネージャーからのエラーを含みます。

エージェントサービスと同様にチェックを実行するには `systemd-run` を使用します。例えば dnf ベースのシステムでは:

```bash
sudo systemd-run --pipe --wait -p User=beszel -p ProtectSystem=strict -p ProtectHome=read-only -p PrivateTmp=yes \
  dnf -q -C check-update
```

終了コード `100` は更新が利用可能で `0` は更新なしを意味します。その他の終了コードはエラーで、出力が説明します。
