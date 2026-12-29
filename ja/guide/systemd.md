# Systemd Services

Beszel は systemd サービスの概要を提供し、ステータス、CPU 使用率、メモリ消費量、その他の指標を表示します。

## Binary agent

バイナリとしてエージェントを実行する場合、systemd 監視のための追加設定は通常不要です。エージェントは systemd サービス情報にアクセスするのに十分な権限で実行されます。

サービスがシステムページに表示されない場合は、エージェントのログでエラーを確認してください。

## Docker agent

system D-Bus ソケットをマウントしてエージェントが systemd と通信できるようにします:

::: tip
Rootless Docker / Podman は system D-Bus ソケットにアクセスできない場合があります。バイナリエージェントを使用してください。
:::

```yaml
services:
  beszel-agent:
    volumes:
      - /var/run/dbus/system_bus_socket:/var/run/dbus/system_bus_socket:ro
```

ログに AppArmor エラーが表示された場合は、以下のセキュリティオプションを追加します:

```yaml
services:
  beszel-agent:
    security_opt:
      - apparmor:unconfined
```

サービスにまだ表示されない場合は、systemd のプライベートソケットもマウントしてみてください:

```yaml
services:
  beszel-agent:
    volumes:
      - /var/run/systemd/private:/var/run/systemd/private:ro
```

最後の手段として、コンテナを特権アクセスで実行できます。これはテストに便利ですが、本番環境での使用は推奨されません。

```yaml
services:
  beszel-agent:
    privileged: true
```

## 表示される内容

エージェントは、少なくとも一度起動した（終了したものも含む）または失敗した状態の systemd サービスのデータを収集し、以下を表示します:

- サービスステータス（active、inactive、failed など）
- CPU とメモリ使用量
- 再起動回数
- ユニットファイルの状態と説明
- ライフサイクル（アクティブになった、非アクティブになったなど）

注:

- ピークメモリ使用量は、systemd が提供する場合はそのサービスの全期間にわたるものです。そうでない場合は、監視期間中の最大メモリ使用量です。
- 最初の接続時にサービスは 0% CPU 使用率を示します。これは正常動作で、次の更新サイクルで CPU 使用量が正しく表示されます。

## Service Logs

サービスをクリックすると、サービス詳細の上に最新のログエントリ（systemd ジャーナルの最後の 200 行）が表示されます。ログ上部のボタンで更新または全画面表示ができます。

エージェントが監視しているサービスのログのみを返します。どのサービスかを制御するには `SERVICE_PATTERNS` を使用してください（[環境変数](./environment-variables.md#service_patterns)）。

ログパネルは、エージェントがシステムジャーナルを読み取れない場合、または `SKIP_SYSTEMD_LOGS` でログが無効化されている場合に非表示になります。

::: warning ログには機密情報が含まれる場合があります
Beszel でシステムを閲覧できるすべてのユーザーは、そのサービスログを読み取ることができ、読み取り専用ユーザーも含まれます。
:::

### Journal access

エージェントは `journalctl` でログを読み取るため、システムジャーナルへの読み取り権限が必要です。エージェント起動時にアクセスを確認するので、権限変更後は再起動してください。

インストーラスクリプトでエージェントをインストールした場合、スクリプトは `beszel-agent` サービスに `SupplementaryGroups=systemd-journal` を `docker-compose.yml` に追加します。これにより、エージェントサービスは `beszel` ユーザーをグループに追加せずにジャーナルを読み取れます。バイナリエージェントのインストールファイルを実行して既存のインストールに追加してください。

手動で設定するには、`sudo systemctl edit beszel-agent` を実行し、以下を追加します:

```ini
[Service]
SupplementaryGroups=systemd-journal
```

その後、エージェントを再起動します:

```bash
sudo systemctl restart beszel-agent
```

ルートで実行されるエージェントはすでにジャーナルを読み取れます。

Docker イメージには公式の `journalctl` が含まれていないため、サービスログはバイナリエージェントでのみ利用可能です。

### ログの無効化

`SKIP_SYSTEMD_LOGS=true` を設定してエージェントのログ提供を停止します。

バイナリエージェントの場合、サービスがジャーナルアクセスを持つか確認します。出力は `SupplementaryGroups=systemd-journal` である必要があります:

```bash
systemctl show beszel-agent -p SupplementaryGroups
```

空の場合は、[Journal access](#journal-access) を参照してください。

### サービスが表示されない場合

1. エージェントとハブの両方が最新か確認する
2. システムd アクセシビリティを確認:

   ```bash
   dbus-send --system --dest=org.freedesktop.systemd1 --type=method_call --print-reply /org/freedesktop/systemd1 org.freedesktop.systemd1.Manager.ListUnits
   ```

3. システムd バージョンの互換性を確認（`ListUnitsByPatterns` メソッドサポートには systemd 243+ が必要）:

   ```bash
   systemctl --version
   ```

4. エージェントのシステムd サービスへのアクセス権限を確認

### よくあるエラー

## トラブルシューティング

### ログが表示されない

1. エージェントとハブの両方が最新であることを確認してください。
2. バイナリエージェントの場合、サービスがジャーナルアクセスを持っていることを確認します。出力は `SupplementaryGroups=systemd-journal` であるべきです。

   ```bash
   systemctl show beszel-agent -p SupplementaryGroups
   ```

   空の場合は、[Journal access](#journal-access) を参照してください。

3. 権限変更後にエージェントを再起動してください。ジャーナルアクセスはエージェント起動時にのみチェックされます。
4. `SKIP_SYSTEMD_LOGS` が `true` に設定されていないことを確認してください。

### メモリ統計が不足

実行中のサービスのメモリ統計が不足している場合、OS プロバイダーが cgroup のメモリ会計を無効にしている可能性があります。これは Raspberry Pi でよく見られます。

cgroup のメモリ会計を有効にするのは非常に簡単です。指示は [GitHub のディスカッション #1433](https://github.com/henrygd/beszel/discussions/1433) または以下のガイドで確認できます。

https://akashrajpurohit.com/blog/resolving-missing-memory-stats-in-docker-stats-on-raspberry-pi/

#### `An AppArmor policy prevents this sender from sending this message to this recipient` { #apparmor-error }

`docker-compose.yml` に以下を追加します:

```yaml
services:
  beszel-agent:
    security_opt:
      - apparmor:unconfined
```

#### `Unknown method 'ListUnitsByPatterns'`

systemd < 243 ではサポート外のメソッドです。systemd 243 以降にアップグレードしてください。

## 互換性

**systemd バージョン**: `ListUnitsByPatterns` メソッドのサポートには systemd 243+ が必要です。
