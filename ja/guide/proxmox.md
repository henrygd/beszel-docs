# Proxmox VE

Beszel は Proxmox VE ノード上の仮想マシンと LXC コンテナを監視できます。各ゲストのステータスとリソース使用量を表示し、実行中のゲストについては履歴チャートも表示します。

これにはハブとエージェントの両方でバージョン `0.22.0` 以降が必要です。ゲストには何もインストールする必要はありません。

## 仕組み

エージェントは API トークンを使用して、Proxmox VE API からゲストのデータを取得します。データを読み取るだけなので、ゲストの起動、停止、変更はできません。

ノードの指標とゲストが同じシステムページに表示されるように、エージェントは Proxmox ノード自体で実行することを推奨します。各エージェントが報告するのは 1 つのノード上のゲストのみです。クラスタの場合は[クラスタ](#clusters)を参照してください。

## セットアップ

### 1. API トークンを作成する {#create-token}

Proxmox ノードで root として以下のコマンドを実行します。`beszel@pve` ユーザーと `monitor` という名前の API トークンを作成し、両方に組み込みの読み取り専用ロール `PVEAuditor` を付与します:

```bash
pveum user add beszel@pve
pveum acl modify / --users beszel@pve --roles PVEAuditor
pveum user token add beszel@pve monitor --privsep 1
pveum acl modify / --tokens 'beszel@pve!monitor' --roles PVEAuditor
```

3 番目のコマンドの出力にある `value` をコピーしてください。これはトークンのシークレットで、一度しか表示されません。

::: tip ユーザーとトークンの両方にロールが必要
`--privsep 1` を指定した場合、トークンはトークンとそのユーザーの両方に付与された権限のみを持ちます。
:::

### 2. エージェントを設定する {#configure-agent}

エージェントに `PROXMOX_TOKEN` を `USER@REALM!TOKENID=SECRET` の形式で設定します。上記のトークンの場合は、`beszel@pve!monitor=` の後にシークレットを続けたものになります。

::: code-group

```ini [Binary (systemd)]
# `systemctl edit beszel-agent` を実行して以下を追加:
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

Docker の例では、エージェントが `https://localhost:8006` の API に接続できるようにホストネットワークを使用しています。使用しない場合は、[`PROXMOX_URL`](#configuration) にノードのアドレスを設定してください。

変更を適用するためにエージェントを再起動します。systemd の場合は次を実行します:

```bash
systemctl restart beszel-agent
```

Docker Compose の場合は、`docker compose up -d` を実行してコンテナを再作成します。

ゲストは次の更新後、通常は 1 分以内にシステムページに表示されます。

## クラスタ {#clusters}

ゲストを監視したい各ノードにエージェントをインストールし、各ノードを別々のシステムとして Beszel に追加してください。ユーザー、トークン、権限はクラスタ全体で共有されるため、すべてのノードで同じトークンを使用できます。

ゲストが別のノードに移動すると、次の更新後にそのノードのシステムに表示されます。それ以前のチャート履歴は元のシステムに残ります。

## 設定 {#configuration}

以下の環境変数をエージェントに設定します。必須なのは `PROXMOX_TOKEN` のみです。[他のエージェント変数](./environment-variables#agent)と同様に、`BESZEL_AGENT_` プレフィックスを付けることもできます。

| 名前 | デフォルト | 説明 |
| --- | --- | --- |
| `PROXMOX_TOKEN` | unset | `USER@REALM!TOKENID=SECRET` 形式の API トークン。Proxmox 監視を有効にします。 |
| `PROXMOX_URL` | `https://localhost:8006` | Proxmox VE API の URL。 |
| `PROXMOX_NODE` | 自動検出 | 監視するノードの名前（Proxmox に表示されるとおり）。 |
| `PROXMOX_INSECURE_TLS` | `true` | TLS 証明書の検証をスキップします。証明書を検証するには `false` に設定します。 |

### 別のマシンで実行するエージェント {#remote-agent}

ノード上でエージェントを実行できない場合は、`PROXMOX_URL` にノードのアドレス（例: `https://192.168.1.10:8006`）を設定してください。ゲストは、エージェントを実行しているマシンのシステムページに、そのマシン自身の指標と並んで表示されます。

デフォルトでは、エージェントは最初の API リクエストに応答したノードを監視します。ロードバランサー経由など、`PROXMOX_URL` が異なるノードに接続する可能性がある場合は、`PROXMOX_NODE` を設定して監視するノードを指定してください。

### TLS 証明書 {#tls}

Proxmox はデフォルトで自己署名証明書を使用するため、`PROXMOX_INSECURE_TLS=false` を設定しない限り、エージェントは証明書を検証しません。

::: warning ネットワーク経由で接続する場合は証明書を検証してください
検証しないと、通信を傍受できる第三者に API トークンを盗まれる可能性があります。`PROXMOX_URL` が別のマシンを指す場合は、`PROXMOX_INSECURE_TLS=false` の設定を推奨します。
:::

検証を有効にする場合、証明書はエージェントを実行するシステム（Docker を使用する場合はコンテナ）で信頼されている必要があります。また、`PROXMOX_URL` のホスト名または IP アドレスに対して有効である必要があります。[`CA_CERT_FILE`](./environment-variables#ca-cert-file) はハブへの接続にのみ適用され、Proxmox には適用されません。

## 表示される内容

- **ゲストテーブル**: 各ゲストのステータス、CPU、メモリ、ディスク、ネットワークとディスク I/O、稼働時間、タグ。システムページに表示されます。**Proxmox Guests** ページにはすべてのシステムのゲストが一覧表示され、少なくとも 1 つのシステムで Proxmox を設定すると、ナビゲーションにリンクが表示されます。
- **チャート**: 実行中のゲストの CPU、メモリ、ネットワーク、ディスク I/O。システムページに表示されます。
- **ゲスト詳細**: ゲストをクリックすると、現在のステータス、ノート、構成を確認できます。Proxmox VE 9 以降では、PSI（Pressure Stall Information）も表示されることがあります。

テンプレートは含まれません。個々のゲストに対するアラートは利用できません。

### 指標の見方 {#metrics}

- **CPU** はノード全体の CPU に対する割合です。Proxmox はゲストに割り当てられた CPU に対する割合を表示するため、通常は数値が異なります。たとえば、16 CPU スレッドのノードで、ある VM が 4 つの vCPU をすべて使用している場合、Beszel では 25%、Proxmox では 100% と表示されます。
- **VM のディスク**は VM のディスクの合計サイズです。Proxmox は VM 内部の使用容量を報告しないためです。ISO イメージ、EFI および TPM ディスク、未使用ディスクは合計に含まれません。変更の反映には約 10 分かかることがあります。
- **LXC コンテナのディスク**はルートディスクの使用容量とサイズです。追加のマウントポイントは含まれません。
- **ネットワークとディスク I/O** はレートの計算に 2 回のサンプルが必要なため、最初は 0 になります。Proxmox はゲストの統計を約 10 秒ごとに更新するため、リアルタイムチャートは毎秒は変化しません。

## プライバシー

::: warning ゲスト詳細には機密情報が含まれる可能性があります
Beszel でシステムを閲覧できるユーザーは、読み取り専用ユーザーを含め全員が、そのゲストのノートと構成を閲覧できます。ゲストのノートにパスワードなどの秘密情報を保存しないでください。
:::

次のオプションは認証情報を含むことが多いため、エージェントはハブに送信する前に構成から削除します:

- コンテナの環境変数（`env` と `lxc.environment*`）
- カスタム QEMU 引数（`args`）

その他のオプションは削除されないため、秘密情報が含まれていないことを確認してください。`root@pam` トークンのような強い権限を持つトークンではなく、[セットアップ手順](#create-token)のとおり `PVEAuditor` ロールのみを持つトークンを使用してください。

## トラブルシューティング

ゲストテーブルの代わりに Beszel に次のいずれかのメッセージが表示される場合は、該当するセクションを参照してください:

- **Unable to get Proxmox guests from ...**: [`Proxmox API unavailable`](#proxmox-api-unavailable) を参照。
- **No guests found.**: [ゲストが表示されない](#missing-guests)を参照。

詳しくはエージェントのログを確認してください:

```bash
journalctl -u beszel-agent | grep -i proxmox
```

Docker エージェントの場合は `docker logs beszel-agent 2>&1 | grep -i proxmox` を使用します。

デフォルトでは、エージェントは Proxmox の問題のみをログに記録するため、正常に動作している場合は何も出力されないのが普通です。ゲストが表示されず、メッセージもない場合は、`PROXMOX_TOKEN` が設定されていることと、エージェントを再起動したことを確認してください。

さらに詳しい情報が必要な場合は `LOG_LEVEL=debug` を設定してください。更新が成功するたびに、`Proxmox guests=` に続けて検出されたゲスト数が記録されます。

### `Proxmox disabled` {#proxmox-disabled}

`PROXMOX_TOKEN` または `PROXMOX_URL` が無効です。どちらが無効かはログメッセージに示されます。トークンにユーザー、レルム、トークン ID、シークレットが含まれていることを確認してください: `beszel@pve!monitor=<secret>`。

### `Proxmox API unavailable` {#proxmox-api-unavailable}

エージェントが API からデータを取得できませんでした。ログメッセージ末尾のエラーを確認してください:

- **`401`**: トークンが間違っているか、期限切れ、または削除されています。`PROXMOX_TOKEN` を確認してください。
- **`connection refused` またはタイムアウト**: エージェントが API に到達できません。`PROXMOX_URL`、ファイアウォール、ノード上で `pveproxy` サービスが実行されているかを確認してください。ホストネットワークを使わずに Docker でエージェントを実行している場合、`localhost` はノードではなくコンテナを指します。
- **証明書エラー**: 証明書が信頼されていないか、`PROXMOX_URL` と一致しません。[TLS 証明書](#tls)を参照してください。

エージェントは再試行を続けるため、設定を変更しない限り再起動は不要です。API が利用できない間も、チャート履歴は表示されます。10 分以上更新されていないゲストは 1 時間ごとのクリーンアップでテーブルから削除され、エージェントが再びデータを取得できるようになると表示されます。

### ゲストが表示されない {#missing-guests}

まず、トークンの権限を確認してください。Proxmox はトークンがアクセスできないゲストをエラーにせず一覧から除外するため、ログに何も残らないことがあります。ログに `Proxmox node CPU count unavailable` と表示される場合は、トークンに `/` の `PVEAuditor` ロールがない可能性があります。

トークンの権限を確認するには、ノードで次を実行します:

```bash
pveum user token permissions beszel@pve monitor
```

出力の `/` パスに `VM.Audit` と `Sys.Audit` が含まれている必要があります。含まれていない場合は、[セットアップ手順](#create-token)の 2 つの `pveum acl modify` コマンドを再度実行してください。

トークンがアクセスできるゲストを確認するには、ノードで次のコマンドを実行します。一部のシェルは `!` を特殊文字として扱うため、シングルクォートはそのまま残してください:

```bash
curl -k -H 'Authorization: PVEAPIToken=beszel@pve!monitor=<secret>' \
  'https://localhost:8006/api2/json/cluster/resources?type=vm'
```

表示されないゲストが一覧に含まれている場合は、その `node` の値を確認してください。エージェントは監視しているノード上のゲストのみを報告します。

### `No Proxmox resources found for node` {#no-resources-for-node}

エージェントが使用しているノード名が、Proxmox のどのノードとも一致しません。

`PROXMOX_NODE` を設定している場合は、Proxmox に表示される名前と完全に一致していることを確認してください。設定していない場合は、[トークンに `PVEAuditor` ロールがあることを確認](#missing-guests)してください。ロールがないとエージェントはノード名を検出できず、代わりに自身のホスト名を使用します。権限を修正したら、名前を再検出できるようにエージェントを再起動してください。

それでも名前が正しくない場合は、`PROXMOX_NODE` を設定してください。

### `Cannot read Proxmox VM config` {#cannot-read-vm-config}

エージェントが少なくとも 1 つの VM の構成を読み取れなかったため、表示されるディスクサイズにはブートディスクしか含まれていない可能性があります。このメッセージは、複数の VM に影響する場合でも一度だけ記録されます。メッセージ末尾のエラーを確認してください。`403` の場合は、トークンに [`PVEAuditor` ロール](#create-token)があることを確認してください。

### `VM.Config.Options` による `Configuration unavailable` {#vm-config-options}

コンテナの詳細に次のようなエラーが表示されることがあります:

```text
403 Permission check failed (/vms/102, VM.Config.Options)
```

これは、環境変数が設定されたコンテナに影響する [Proxmox のバグ](https://github.com/proxmox/pve-container/commit/2b415bfe379f3fadb3fdd1e643a09e504fc7a049)が原因です。利用できないのは構成とノートのみで、ゲストのステータスと指標は引き続き機能します。

このバグは `pve-container` 6.1.16 で修正されています。バージョンを確認するには、ノードで次を実行します:

```bash
pveversion -v | grep pve-container
```

それより古い場合は、ノードを更新してください。バグの回避策としてトークンに `VM.Config.Options` 権限を付与しないでください。ゲストのオプションを変更できるようになってしまいます。
