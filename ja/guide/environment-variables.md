# 環境変数

リストの値はカンマで区切り、スペースは入れないでください。例として: `SENSORS=sensor_1,sensor_2`。

## ハブ

環境変数は任意で `BESZEL_HUB_` のプレフィックスを付けることができます。

| 名前                    | デフォルト | 説明                                                                                                                                 |
| ----------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| `AGENT_LISTEN`          | unset   | エージェント接続エンドポイントのみを提供する追加リスナーのポートまたは `host:port`。[下記](#agent-listen)を参照してください。 |
| `APP_URL`               | unset   | ハブの URL。メールと通知のリンクに使用されます。サブパスで提供する場合は必ず設定してください（[serving at a subpath](./reverse-proxy) を参照）。                            |
| `AUTO_LOGIN`            | unset   | 自動的に認証するユーザーのメールアドレス。                                                      |
| `CHECK_UPDATES`         | false   | ハブが更新をチェックし、通知を表示するかどうかを許可します。                                                                                 |
| `CONTAINER_DETAILS`     | true    | ウェブ UI でコンテナの詳細（inspect、logs）を表示するかどうかを許可します。                                                                              |
| `CSP`                   | unset   | `Content-Security-Policy` ヘッダーにこの値を追加します。                                                                                    |
| `DISABLE_PASSWORD_AUTH` | false   | パスワード認証を無効にします。OAuth を使用したい場合はこちらを無効にしてください。                                                         |
| `DISABLE_SSH`           | false   | ハブがエージェントへ SSH 接続を試みるかどうかを無効にします。エージェントは WebSocket で接続する必要があります。                         |
| `HEARTBEAT_INTERVAL`    | `60`    | ハートビート ping の間隔（秒）。`HEARTBEAT_URL` が設定されていない場合は効果がありません。                                                     |
| `HEARTBEAT_METHOD`      | `POST`  | ハートビート ping の HTTP メソッド。有効な値は `GET`、`POST`、`HEAD` です。                                                           |
| `HEARTBEAT_URL`         | unset   | 定期的に外部 URL に ping を送信し、Beszel のヘルスチェックを行います。設定されていない場合は機能が無効になります。                      |
| `MCP`                   | false   | AI アシスタント向けの [MCP サーバー](./mcp) を `/mcp` で有効にします。 |
| `MFA_OTP`               | false   | ユーザーおよびスーパーユーザーに対してメール OTP 認証を有効にします。SMTP サーバーの設定が必要です。                               |
| `OAUTH_DEFAULT_USER_ROLE` | `user` | `user`（デフォルト）または `readonly` を新規 OAuth ユーザーに割り当てます。`admin` などの他値は `user` にフォールバックし、警告が出ます。 |
| `OAUTH_DISABLE_POPUP`   | false   | ポップアップウィンドウを無効にし、同一ウィンドウでログインします。リバースプロキシや埋め込みブラウザ環境で使用してください。               |
| `SHARE_ALL_SYSTEMS`     | false   | すべてのユーザーにシステムへのアクセス権を付与します。ユーザーはシステムの編集や削除が可能です（`readonly` ロールを除く）。                |
| `SYNC_SYSTEM_NAMES`     | false   | エージェント接続時にホスト名からシステム表示名を同期します。エージェントは起動時にホスト名を読み取るため、再起動が必要です。               |
| `TRUSTED_AUTH_HEADER`   | unset   | 独自認証を実装する場合に使用するヘッダー。ヘッダーには認証済みユーザーのメールを含めます。                                               |
| `TRUSTED_PROXY_IPS`     | unset   | プロキシの IP アドレスまたは CIDR 範囲をカンマ区切りで指定します。指定すると、これらのアドレスからのリクエストでのみヘッダーが信頼されます。 |
| `USER_CREATION`         | false   | OAuth2 / OIDC の自動ユーザー作成を有効にします。                                                                                          |
| `USER_EMAIL`            | unset   | 初回ユーザー作成時に使用するメールアドレスです。新規インストール時に管理者アカウントが作成されます。                                   |
| `USER_PASSWORD`         | unset   | 初回ユーザー作成時に使用するパスワードです。                                                                                               |

### `AGENT_LISTEN`

デフォルトでは、エージェントはウェブ UI と同じポートに接続します。`AGENT_LISTEN` を設定すると、ハブはエージェント用の WebSocket エンドポイント（`/api/beszel/agent-connect`）のみを提供する別のポートでも待ち受けます。それ以外のパスはすべて 404 を返すため、このポートからウェブ UI や API にはアクセスできません。エージェントの認証方式（トークン、フィンガープリント、SSH キー）はメインポートと同じです。

値にはポート（`AGENT_LISTEN=8091`、すべてのインターフェースで待ち受け）または `host:port` の組（`AGENT_LISTEN=127.0.0.1:8091`、`AGENT_LISTEN=[::1]:8091`）を指定します。値が無効な場合やポートをバインドできない場合、ハブは起動時に終了します。

これは、ウェブ UI が認証を行うリバースプロキシの背後にあり（例: `TRUSTED_AUTH_HEADER` を使用）、メインポートを公開したくない場合に便利です。`--http=127.0.0.1:8090` でメインポートを localhost にバインドし（またはファイアウォールで制限し）、プロキシ経由でアクセスして、エージェントの `HUB_URL` をエージェント用ポートに向けてください（例: `HUB_URL=http://hub.example.com:8091`）。

Docker で実行する場合は、エージェント用ポートの公開（`8091:8091`）を忘れないでください。

### `AUTO_LOGIN`

`AUTO_LOGIN` を設定すると、認証をバイパスし、単一ユーザーアカウントのみ使用できます。

### `DISABLE_PASSWORD_AUTH`

この設定は認証全体を無効にするものではなく、パスワードログインを無効にします。OAuth を使用したい場合はこちらを無効にしてください。

### `DISABLE_SSH`

デフォルトでは、ハブはエージェントに SSH 接続を試みます。エージェントがアクティブな WebSocket 接続を持たない場合に行われます。`DISABLE_SSH=true` を設定するとこの機能がオフになります。接続が切れたシステムはダウンとマークされ、エージェントは WebSocket で再接続を試みます。すべてのエージェントが WebSocket で接続している場合や、エージェントが定期的に電源オフになる場合に有用です。エージェントは `HUB_URL` と `TOKEN` を設定してハブに接続する必要があります。

これはエージェント側の `DISABLE_SSH` 変数とは別です（エージェントの SSH サーバーを無効にします）。

### `MFA_OTP`

`true` に設定すると、マルチファクタ認証（MFA）としてメール OTP がユーザーおよびスーパーユーザーに適用されます。`superusers` に設定した場合は、Beszel へのログイン時に OTP が必要になります（PocketBase でのログイン時）。

SMTP サーバーの設定が完了していない場合は有効化しないでください。

### `SHARE_ALL_SYSTEMS`

`true` に設定すると、すべてのユーザーがシステムにアクセスできるようになります。ユーザーはシステムの編集や削除が可能ですが、`readonly` ロールの場合は編集できません。

### `SYNC_SYSTEM_NAMES`

`SYNC_SYSTEM_NAMES=true` をハブに設定すると、エージェント接続時にホスト名からシステム表示名を同期します。ハブはエージェント接続ごとにシステム情報を取得し、カスタム表示名をホスト名に置き換えます。エージェントは起動時にホスト名を読み取るため、名前を変更する場合はエージェントを再起動してください。

### `OAUTH_DEFAULT_USER_ROLE`

`OAUTH_DEFAULT_USER_ROLE` は、`USER_CREATION` が有効な場合に新規 OAuth ユーザーに割り当てられるロールを設定します。有効な値は `user`（デフォルト）と `readonly` です。`admin` など他値は `user` にフォールバックし、警告がログに記録されます。

この設定はユーザーが最初に作成されたときにのみ適用され、既存ユーザーには影響しません。管理者が後から付与したロールはログイン後も保持されます。

### `OAUTH_DISABLE_POPUP`

`true` に設定すると、OAuth2 ログインフローは同じウィンドウで開かれ、ポップアップは表示されません。リバースプロキシや埋め込みブラウザ環境でポップアップがブロックされる場合に使用してください。

リダイレクトフローでは、ユーザーはアプリのベース URL（例：`https://beszel.example.com/`）をプロバイダー設定の追加 OAuth リダイレクト URI として登録する必要があります（既存の `{url}/api/oauth2-redirect` に加えて）。

### Heartbeat 監視

環境変数で設定されたこれらの値は、設定が優先され、設定ページは読み取り専用になります。

`HEARTBEAT_URL` が設定されている場合、Beszel は指定された URL に定期的な外部 ping を送信します（例：Healthchecks.io、BetterStack、Uptime Kuma など）。これにより、Beszel インスタンス自体のヘルスチェックが可能になります。デッドマン・スイッチ方式で、ping が停止すると外部サービスがアラートを送信します。

デフォルトの `POST` メソッドを使用する場合、Beszel は JSON ペイロードで現在の状態概要を送信します：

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

`GET` または `HEAD` は、ボディ不要のシンプルな ping が必要なサービスで使用してください。
絶対ルール:
- すべての見出し行(#から始まる行)は必ず日本語に翻訳する。Beszel・Docker・Podman・Docker Compose・SSH・OAuth・REST API・PocketBaseなどの固有名詞・製品名のみ英字を残せる。
- 本文もすべて日本語に翻訳する。英文のまま残してはいけない。blockquote内も含む。
- 出力は翻訳後のテキストのみ。前置き・解説・コメントは一切書かない。出力をコードフェンスで囲まない。
- コードブロック(``` ```内部)、コマンド、URL、画像・リンクのURL、HTMLタグ・属性・SVG、YAMLキー、`:::` マーカー、{#anchor} 属性は原文のまま一切変更しない。コードブロック内のコメントも変更しない。
- Markdown構造(見出しレベル・リスト・表・blockquote・コードフェンス数)を厳密に維持する。省略・要約は禁止。
- インラインコード内の英数字は翻訳しない。
- 文体は自然で簡潔な技術文書の日本語(です・ます調)。文を途中で省略しない。
- ドキュメント内のリンクURL・{#anchor}・#アンカーは原文のまま維持すること(変更しない)。

### `TRUSTED_AUTH_HEADER`

このヘッダーを設定するのは、独自の認証を実装し、組み込みの認証をバイパスしたい場合のみです。指定されたヘッダーには、認証されたユーザーのメールアドレスを含める必要があります。

例えば、Cloudflare Access を使用する場合、Cloudflare がこのヘッダーを使用してユーザーのメールを提供するため、`TRUSTED_AUTH_HEADER=Cf-Acc...ail` と設定することがあります。

### `TRUSTED_PROXY_IPS`

デフォルトでは、ハブはすべてのリクエストで `TRUSTED_AUTH_HEADER` を尊重します。ハブに直接アクセスできる場合、リバースプロキシを経由せずにアクセスできる誰もが自分でヘッダーを設定できます。

`TRUSTED_PROXY_IPS` を、プロキシが接続元とする IP アドレスまたは CIDR 範囲のカンマ区切りリストとして設定します。ヘッダーは他のアドレスからのリクエストでは無視され、通常のログインにフォールスルーします。例えば、固定アドレスのプロキシコンテナの場合は `TRUSTED_PROXY_IPS=172.18.0.5`、またはプライベート範囲の場合は `TRUSTED_PROXY_IPS=10.0.0.0/8,fd00::/8` とします。

チェックは接続元のアドレスを使用し、`X-Forwarded-For` ではないため、プロキシ自体のアドレスをリストしてください。有効な IP または CIDR 範囲でないエントリは、ハブのコンソール出力で警告とともにスキップされます。有効なエントリが一つもない場合、ヘッダーはどの場所からも信頼されません。

## Agent

環境変数は任意で `BESZEL_AGENT_` でプレフィックス付けできます。

`Since` は、その変数が公開リリースノートに初めて記載された Beszel リリースを示します。

| Name | デフォルト | 説明 | Since |
| ------------------------- | ------- | ---------------------------------------- | ----- |
| `ALL_PROXY` | unset | SOCKS5プロキシ（エージェントの外部WebSocket接続先ハブ）。 | - |
| `CA_CERT_FILE` | unset | ハブがプライベートまたは自己署名CAを使用する場合、PEM証明書ファイルに設定する。 | 0.19.0 |
| `CONTAINER_NAME_LABEL` | unset | Dockerラベルまたはラベルテンプレートを使用してコンテナに名前を付ける。[`CONTAINER_NAME_LABEL`](#container-name-label) 参照。 | 0.21.1 |
| `DATA_DIR` | unset | 永続データディレクトリ。 | - |
| `DISABLE_SSH` | false | SSHサーバーを完全に無効化する（WebSocket接続のみ）。 | 0.18.4 |
| `DISK_USAGE_CACHE` | unset | 追加ディスクの使用状況をキャッシュする期間（例: `5m` や `1h`）を指定し、再チェックでディスクを起動しないようにする。 | 0.17.0 |
| `DOCKER_HOST` | unset | Dockerホスト（docker.sock）をオーバーライドする。 | - |
| `DOCKER_IMAGE_CHECK` | true | コンテナイメージの更新をチェックする。`false` に設定するとレジストリ要求を無効にする。 | - |
| `DOCKER_STOPPED_CONTAINERS` | false | 停止、終了、一時停止しているコンテナも報告する。[`DOCKER_STOPPED_CONTAINERS`](#docker-stopped-containers) を参照。 | 0.22.0 |
| `DOCKER_TIMEOUT` | `2100ms` | Docker API呼び出しのタイムアウトをオーバーライドする。Goの期間形式（例: `5s`、`2100ms`）を受け付ける。 | - |
| `EXCLUDE_CONTAINERS` | unset | 監視対象から除外するコンテナ。 | 0.15.3 |
| `EXCLUDE_SMART` | unset | 監視対象から除外する S.M.A.R.T. デバイス。 | 0.16.0 |
| `EXIT_ON_DNS_ERROR` | false | ハブ接続時のDNS参照エラーでリトライせずエージェントを終了する。 | - |
| `EXTRA_FILESYSTEMS` | unset | バイナリ使用時に追加ディスクを監視する。[Additional Disks](./additional-disks) 参照。 | - |
| `FAN_SENSORS` | unset | ファンセンサーのホワイトリストまたはブラックリスト（Linuxのみ）。`[SENSORS](#sensors)` と同じ構文を使用する。デフォルトはホワイトリストで、`-` でプレフィックスするとブラックリストになる。 | 0.21.2 |
| `FILESYSTEM` | unset | ルートディスク統計に使用するデバイス、パーティション、またはマウントポイント。 | - |
| `GPU_COLLECTOR` | unset | GPUコレクターのカンマ区切りリスト（順序付き）。デフォルトの自動検出優先度を上書きする。有効な値: | - |
| `HUB_HEADERS` | unset | エージェントがハブに接続する際に送信する追加の HTTP ヘッダー。Cloudflare Access や Pangolin のような認証プロキシの背後にあるハブの場合に使用します。 | 0.21.1 |
| `HUB_URL` | unset | ハブの URL。 | - |
| `INTEL_GPU_DEVICE` | unset | `intel_gpu_top` の `-d` 値を指定します。[Intel GPU](./gpu.md#intel) を参照。 | 0.15.3 |
| `KEY` | unset | 認証に使用する公開 SSH キー。ハブで提供されます。 | - |
| `KEY_FILE` | unset | 環境変数ではなくファイルから公開キーを読み込みます。 | - |
| `LHM` | false | Windows センサー用に LibreHardwareMonitor を使用します。 | 0.12.7 |
| `LISTEN` | 45876 | リッスンするポートまたは host:port。 | - |
| `LOG_LEVEL` | info | ログレベル。有効な値: "debug", "info", "warn", "error"。 | - |
| `MEM_CALC` | unset | デフォルトのメモリ計算を上書きします。 | - |
| `NETWORK` | unset | リスナーのネットワーク。"tcp", "tcp4", "tcp6", または "unix"。 | - |
| `NICS` | unset | ネットワークインターフェースのホワイトリストまたはブラックリスト。[`SENSORS`](#sensors) と同じ構文を使用。デフォルトはホワイトリスト、`-` で始まる場合はブラックリスト。 | 0.12.11 |
| `NVML` | false | `GPU_COLLECTOR` が未設定の場合に NVIDIA GPU 監視に NVML を使用します。 | - |
| `PACKAGE_UPDATES_INTERVAL` | 1h | パッケージ更新を確認する間隔。`0` はチェックを無効にします。[パッケージ更新](./package-updates) を参照。 | 0.21.0 |
| `PRIMARY_SENSOR` | unset | 'All Systems' テーブルで表示する特定の温度センサー。 | - |
| `PROXMOX_INSECURE_TLS` | true | Proxmox VE API の TLS 証明書検証をスキップする。[TLS 証明書](./proxmox#tls)を参照。 | 0.22.0 |
| `PROXMOX_NODE` | 自動検出 | 監視する Proxmox VE ノードの名前。[Proxmox VE](./proxmox#configuration) を参照。 | 0.22.0 |
| `PROXMOX_TOKEN` | unset | Proxmox VE API トークン（`USER@REALM!TOKENID=SECRET`）。[Proxmox VE 監視](./proxmox)を有効にする。 | 0.22.0 |
| `PROXMOX_URL` | `https://localhost:8006` | Proxmox VE API の URL。[Proxmox VE](./proxmox#configuration) を参照。 | 0.22.0 |
| `SENSORS` | unset | 温度センサーのホワイトリストまたはブラックリスト。[`SENSORS`](#sensors) と同じ構文を使用。デフォルトはホワイトリスト、`-` で始まる場合はブラックリスト。 | - |
| `SENSORS_TIMEOUT` | 2s | 温度収集タイムアウトをカスタマイズする期間。 | 0.18.7 |
| `SERVICE_PATTERNS` | unset | 監視対象の systemd サービスパターンのリスト。パターンのいずれかに一致するサービスが監視対象となり、それ以外は無視されます。 | 0.18.5 |
| `SKIP_GPU` | false | GPU 監視を無効にする。 | 0.12.12 |
| `SKIP_SYSTEMD` | false | Systemd サービス監視を無効にする。 | 0.17.0 |
| `SKIP_SYSTEMD_LOGS` | false | systemd サービスログの監視を無効にする。[Systemd Services](./systemd.md#service-logs) を参照。 | 0.21.0 |
| `SKIP_WIFI` | false | Wi-Fi 信号監視を無効にする。[Wi-Fi Monitoring](./wifi) を参照。 | 0.21.0 |
| `SMART_DEVICES` | unset | 監視対象の S.M.A.R.T. デバイスのリスト。各デバイスはデバイスパスと（任意で）デバイスタイプのコロン区切りのペアで指定する。 | - |
| `SMART_DEVICES_SEPARATOR` | , | `SMART_DEVICES` を分割するセパレータ — 0.18.3 |  |
| `SMART_INTERVAL` | 1h | S.M.A.R.T. デバイスをチェックする間隔。 | 0.18.0 |
| `SYS_SENSORS` | unset | センサーの sys パスを上書きする。[#160](https://github.com/henrygd/beszel/discussions/160) を参照。 | - |
| `SYSTEM_NAME` | unset | ユニバーサルトークン登録時のシステム名を上書きする。未設定の場合はホスト名がデフォルトとなる。 | 0.13.0 |
| `TOKEN` | unset | WebSocket 登録トークン。ハブで提供される。 | - |
| `TOKEN_FILE` | unset | 環境変数の代わりにファイルからトークンを読み込む。 | - |
| `USE_CGROUP` | false | エージェント自身のコンテナから CPU とメモリを報告する。ホストではなく。[`USE_CGROUP`](#use-cgroup) を参照。 | - |
| `ZFS_INTERVAL` | 1h | ZFS プール情報（スクラブ、vdev、データセット）を更新する間隔。 | - |

### `ALL_PROXY`

エージェントのアウトバウンド WebSocket 接続を SOCKS5 プロキシ経由でハブへルーティングします。対応スキームは `socks5://` と `socks5h://` のみです（`socks5h` はプロキシ側で DNS を解決します）。

例: `ALL_PROXY=socks5h://proxy.example.com:1080`

### `CA_CERT_FILE`

エージェントからハブへの HTTPS 接続は標準的な証明書とホスト名検証を使用します。OS が信頼する公開証明書であれば追加設定は不要です。

プライベート CA や自己署名 CA を使用するハブでは、CA_CERT_FILE を PEM 証明書ファイルに設定します:

```yaml
services:
  beszel-agent:
    volumes:
      - ./hub-ca.crt:/etc/beszel/hub-ca.crt:ro
    environment:
      HUB_URL: https://hub.internal.example
      CA_CERT_FILE: /etc/beszel/hub-ca.crt
```

ファイルには 1 つ以上の CA 証明書を含められます。これらはシステムのトラストストアに追加されるため、公開信頼された証明書も引き続き機能します。

証明書には HUB_URL のホスト名と一致するサブジェクト代替名（SAN）が含まれている必要があります。ファイルが欠落・読み取り不能・空・不正形式の場合、エージェントは起動しません。

### `CONTAINER_NAME_LABEL` {#container-name-label}

コンテナ名の代わりに Docker ラベルから取得した名前でコンテナを報告します。これは、コンテナ名にランダムな接尾辞が付いて読みにくくなり、再デプロイのたびに新しいチャート系列が始まる Coolify のようなプラットフォームで便利です。

ラベルキー、または `${label}` でラベルを参照するテンプレートを設定します。テンプレート内の他のテキストはそのまま使われ、`$$` はリテラルの `$` です。

```bash
# Use the value of a single label
CONTAINER_NAME_LABEL=coolify.serviceName

# Combine labels with other text
CONTAINER_NAME_LABEL='${coolify.projectName} - ${coolify.serviceName}'
```

Docker Compose は `docker-compose.yml` 内の `$` を変数置換として扱うため、そこでは各 `$` を `$$` と書きます:

```yaml
services:
  beszel-agent:
    environment:
      CONTAINER_NAME_LABEL: $${coolify.projectName} - $${coolify.serviceName}
```

- 参照したラベルが欠落しているか空の場合、コンテナは Docker 名を使い続けます。
- 同じ名前になるコンテナが 2 つ以上ある場合（1 つのサービスのレプリカなど）は、統計が混在しないようにそれぞれ Docker 名が使われます。
- [`EXCLUDE_CONTAINERS`](#exclude-containers) は引き続き Docker 名に一致します。
- ラベルはエージェントによって読み取られ、ハブには送信されません。
- 無効なテンプレートはエラーとして記録され、無視されます。
- 変更前に記録されたチャート履歴は旧名称のまま残ります。

### `DATA_DIR`

未設定の場合に適したディレクトリを探します。現在はシステムフィンガープリントの保存にのみ使用されますが、将来SQLiteデータベースに使用される可能性があります。フィンガープリントは決定的であるため、ディレクトリが見つからない場合でも多くの場合警告を無視できます。

### `DOCKER_HOST`

Dockerソケットプロキシは、APIリクエストをフィルタリングすることで、直接の `docker.sock` 接続よりも安全な代替手段を提供します。Beszelはコンテナ情報の読み取りアクセスのみを必要とします。[linuxserver/docker-socket-proxy](https://github.com/linuxserver/docker-socket-proxy) の場合、`CONTAINERS=1` を設定します。

Docker監視を完全に無効にするには、これを空文字列に設定することもできます (`DOCKER_HOST=""`)。

### `DOCKER_IMAGE_CHECK`

エージェントは定期的にコンテナイメージレジストリに問い合わせ、新しいイメージがあるか確認します。`DOCKER_IMAGE_CHECK=false` を設定してこれらのチェックを無効にし、関連する外部レジストリリクエストを防ぎます。イメージ更新チェックはデフォルトで有効です。

### `DOCKER_STOPPED_CONTAINERS` {#docker-stopped-containers}

`DOCKER_STOPPED_CONTAINERS=true` を設定すると、実行中でないコンテナ（終了、作成済み、一時停止、再起動中）も報告します。これらはステータスとともにコンテナテーブルに表示され、エラーで終了したコンテナや再起動を繰り返すコンテナはシステムテーブルで問題としてカウントされます。停止中のコンテナにはリソース使用量がないため、チャートには追加されません。

終了したコンテナが多数あるホスト（CI ランナーなど）では、そのすべてについてエントリが送信・保存されるため、デフォルトでは無効です。

::: warning ハブ 0.22.0 以降が必要
古いハブは停止中のコンテナを認識できず、チャートに空の系列として表示します。
:::

### `DOCKER_TIMEOUT`

デフォルトのDocker API呼び出しタイムアウト `2100ms` を上書きします。任意のGo期間文字列を受け入れます (例: `5s`, `500ms`)。遅いシステムでDocker関連のタイムアウトが発生する場合、これを増加させます。

### `EXIT_ON_DNS_ERROR`

`true` に設定すると、エージェントは接続を再試行せず、DNSルックアップ失敗時に直ちに終了します。DNS失敗が恒久的な誤設定を示す環境で、一時的なネットワーク問題ではなく有用です。

### `FAN_SENSORS` {#fan-sensors}

ファンセンサーのホワイトリストまたはブラックリスト (Linuxのみ)。`[SENSORS](#sensors)` と同じ構文を使用します。デフォルトではホワイトリストとして扱われ、`-` でプレフィックスされるとブラックリストになります。

値はファンチャートに表示されるファン名と照合されます。hwmon ドライバーがラベルを提供する場合は `<chip>_<label>`、そうでない場合は `<chip>_fan<N>`（例: `nct6798_fan2`）になります。

| `FAN_SENSORS` value | Mode      | Action                                              |
| ------------------- | --------- | --------------------------------------------------- |
| `foo_*`             | ホワイトリスト | Only fans matching `foo_*` are allowed.             |
| `foo_1,bar_*`       | ホワイトリスト | Only fans matching `foo_1` and `bar_*` are allowed. |
| `-foo_*`            | ブラックリスト | Excludes fans matching `foo_*`; all others allowed. |
| `-foo_1,bar_*`      | ブラックリスト | `foo_1` と `bar_*` を除外し、その他を許可します。   |
| `""`                | 無効 | Disable fan monitoring with an empty string.        |

`FAN_SENSORS` は `SENSORS` と独立しています。`SENSORS=""` を設定すると温度監視のみが無効になります。

### `GPU_COLLECTOR` {#gpu-collector}

カンマ区切りのコレクタのリスト（試行順）。デフォルトの自動検出優先度を上書きします。有効な値:

| Value           | Description                                      |
| --------------- | ------------------------------------------------ |
| `nvtop`         | nvtop (multi-vendor)                             |
| `nvml`          | NVIDIA Management Library                        |
| `nvidia-smi`    | NVIDIA System Management Interface               |
| `intel_sysfs`   | Intel sysfs interface                            |
| `intel_gpu_top` | Intel GPU top                                    |
| `amd_sysfs`     | AMD sysfs interface                              |
| `rocm-smi`      | AMD ROCm System Management Interface             |
| `macmon`        | macmon (Apple Silicon)                           |

例: `GPU_COLLECTOR=nvml,nvidia-smi` は NVML を最初に試行し、nvidia-smi にフォールバックします。

### `HUB_HEADERS` {#hub-headers}

エージェントがハブに接続する際に送信する追加の HTTP ヘッダー。Cloudflare Access や Pangolin のような認証プロキシの背後にあるハブの場合に使用します。

各ヘッダーは `Name: value` の形式です。複数のヘッダーは改行またはカンマで区切ります:

```yaml
services:
  beszel-agent:
    environment:
      HUB_URL: https://beszel.example.com
      HUB_HEADERS: |
        CF-Access-Client-Id: abc123.access
        CF-Access-Client-Secret: def456
```

1 行で: `HUB_HEADERS="CF-Access-Client-Id: abc123.access, CF-Access-Client-Secret: def456"`

値にカンマを含めることはできません。1 つのヘッダーに複数の値を送るには、ヘッダーを繰り返します（例: `Cache-Control: no-cache, Cache-Control: no-store`）。

`X-Token` と `X-Beszel` は予約済みで無視されます。不正な値があるとエージェントは起動できません。

### `KEY` / `KEY_FILE`

改行で区切れば複数のキーを指定できます。行の先頭に `#` を付けるとコメントにできます。

### `LHM`

Windows のみ。エージェントは温度センサー検出のために [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) を含みます。

使用するには `LHM=true` を設定し、[PawnIO](https://pawnio.eu/) がインストールされていることを確認します。センサーが表示されない場合は、管理者としてエージェントを実行してみてください。

### `LISTEN`

ホストはリテラルの IP アドレスまたは Unix ソケットへのフルパスである必要があります。IPv6 アドレスの場合は角括弧で囲む必要があります（例: `[2001:db8::1]:45876`）。

### `MEM_CALC`

使用メモリのデフォルト値は gopsutil の [Used](https://pkg.go.dev/github.com/shirou/gopsutil/v4@v4.24.6/mem#VirtualMemoryStat) 計算に基づきます。これは `free` とほぼ一致するはずです。`MEM_CALC` を `htop` に設定すると htop の計算に合わせます。

### `NETWORK`

デフォルトは address の値に依存します。address が `/` で始まる場合は unix ソケットとして扱われます。それ以外の場合は `tcp` が使用されます。

### `NICS`

デフォルトではホワイトリストとして扱われます。`-` を接頭辞にすることでブラックリストとして使用できます。

| `NICS` value   | Mode      | Action                                                    |
| --------------- | --------- | --------------------------------------------------------- |
| `foo_*`        | ホワイトリスト | `foo_*` に一致するインターフェースのみ許可します。             |
| `foo_1,bar_*`  | ホワイトリスト | `foo_1` と `bar_*` インターフェースのみ許可します。              |
| `-foo_*`       | ブラックリスト | `foo_*` に一致するインターフェースを除外し、その他を許可します。 |
| `-foo_1,bar_*` | ブラックリスト | `foo_1` と `bar_*` を除外し、その他を許可します。         |
| `""`           | 無効 | （空文字列で）インターフェース帯域モニタリングを無効化します。   |

### `PRIMARY_SENSOR`

特定のセンサーが定義されていない場合、最高温度が使用されます。

### `SENSORS`

デフォルトではホワイトリストとして扱われます。`-` を接頭辞にすることでブラックリストとして使用できます。

| `SENSORS` value | Mode      | Action                                                 |
| --------------- | --------- | ------------------------------------------------------ |
| `foo_*`         | ホワイトリスト | `foo_*` に一致するセンサーのみ許可します。             |
| `foo_1,bar_*`   | ホワイトリスト | `foo_1` と `bar_*` センサーのみ許可します。 |
| `-foo_*`        | ブラックリスト | `foo_*` に一致するセンサーを除外し、その他を許可します。 |
| `-foo_1,bar_*` | ブラックリスト | `foo_1` と `bar_*` を除外し、その他を許可します。      |
| `""`           | 無効 | （空文字列で）温度モニタリングを無効化します。   |

### `SERVICE_PATTERNS`

systemd サービス名に一致する glob パターンのカンマ区切りリスト。いずれかのパターンに一致するサービスは監視対象となります。その他は無視されます。

```dotenv
SERVICE_PATTERNS="beszel*,docker*,kubelet*"
```

<!-- マッチしたサービスのみが [Failed Services alert](./systemd.md#alerts) をトリガーする対象となります。 -->
### `SKIP_SYSTEMD_LOGS`

`true` に設定して、エージェントが systemd サービスログの提供を停止するようにします。Web UI のログパネルは非表示になります。

```dotenv
SKIP_SYSTEMD_LOGS=true
```

### `SMART_DEVICES`

`smartctl --scan` で検出されたデバイスを上書きするために使用します。各デバイスはデバイスパスと（任意で）デバイスタイプのコロン区切りのペアで指定します。例:

```dotenv
SMART_DEVICES=/dev/nvme0:nvme,/dev/sda:sat
```

これは完全なリストである必要はなく、`smartctl --scan` で検出された他のデバイスと結合されます。空文字列に設定された場合、SMART 監視は完全に無効化されます。

### `USE_CGROUP` {#use-cgroup}

Linux のみです。デフォルトでは、Docker または Podman で実行中のエージェントはホストの CPU とメモリを報告します。`USE_CGROUP=true` を設定すると、エージェント自身のコンテナの cgroup（v1 または v2）を使用して使用量と制限を報告します。これは、ホストにアクセスできない隔離環境など、コンテナ自体を監視したい場合に有用です。

- CPU 使用量は、設定されていればコンテナの CPU クオータまたは cpuset に対して測定されます。このモードではコア単位の使用量は表示されません。
- 合計メモリはコンテナのメモリ制限、または制限がない場合のホストの合計です。ファイルキャッシュは使用済みメモリではなくキャッシュとして報告され、共有メモリと tmpfs は使用済みとしてカウントされます。`MEM_CALC` は適用されません。
- スワップなどの他の指標は影響を受けません。cgroup データが読み取れない場合、エージェントはホストの指標にフォールバックします。

コンテナには独自の cgroup 名前空間が必要で、これは Docker と Podman の cgroup v2 のデフォルトです。コンテナが `--cgroupns=host`（Compose の `cgroup: host`）で実行される場合、エージェントはホストのルート cgroup を見るため、指標はホスト全体をカバーし、起動時に警告が記録されます。

LXC 内では、CPU はすでに cgroup の会計を自動的に使用します。`USE_CGROUP=true` を設定してメモリにも cgroup を使用します。

### `EXCLUDE_CONTAINERS` {#exclude-containers}

コンテナ名に基づいて監視対象から除外します。カンマ区切りのパターンで、ワイルドカードマッチングに `*` を使用します。

例:

```bash
# 特定の名前を除外
EXCLUDE_CONTAINERS="test-web,test-api"

# "test-" で始まるすべてのコンテナを除外
EXCLUDE_CONTAINERS="test-*"

# "-staging" で終わるすべてのコンテナを除外
EXCLUDE_CONTAINERS="*-staging"

# 中間にパターンがあるコンテナを除外
EXCLUDE_CONTAINERS="*-temp-*"

# 複数のパターン（テストコンテナとステージングコンテナを除外）
EXCLUDE_CONTAINERS="test-*,*-staging,dev-*"
```

## 廃止項目

これらの変数は廃止予定ですが、下位互換性のために残ります。

| 名前        | デフォルト | 説明 |
| ----------- | ---------- | ------ |
| `AMD_SYSFS` | false   | AMD GPU データに `rocm-smi` の代わりに AMD sysfs インターフェースを使用します。`GPU_COLLECTOR=amd_sysfs` を使用してください。 |
| `PORT`      | 45876   | `LISTEN` に名称変更されました。 |

## 環境変数の設定

### Docker

Docker Compose の場合、`docker-compose.yml` の `environment` または `env_file` 属性を使用します ([指示](https://docs.docker.com/compose/how-tos/environment-variables/set-environment-variables/)）。

`docker run` の場合、`-e`、`--env`、または `--env-file` フラグを使用します ([指示](https://docs.docker.com/reference/cli/docker/container/run/#env))。

### Windows

以下のコマンドで NSSM のサービスを編集します。GUI で右側にスクロールして環境変数を見つけます。

```powershell
nssm edit beszel-agent
```

コマンドラインから直接オプションを変更することもできます：

```powershell
nssm set beszel-agent AppEnvironmentExtra "+EXTRA_FILESYSTEMS=D:,E:"
```

完了後はサービスを再起動します：`nssm restart beszel-agent`

### Homebrew

環境変数は `~/.homebrew/services/beszel-agent.env`、または `$XDG_CONFIG_HOME/homebrew/services/beszel-agent.env`（`XDG_CONFIG_HOME` が設定されている場合）に設定します。1 行につき `KEY=value` の形式で記述します：

```ini
KEY=ssh-ed25519 AAAA...
LISTEN=45876
EXTRA_FILESYSTEMS=sdb1,sdc1
```

- 値はそのまま使用されます。引用符で囲むことはせず、`$PATH` などの変数は展開されません。  
- `#` で始まる行はコメントです。  
- Homebrew はファイルがグループまたは世界書き込み可能の場合は無視するため、`chmod 600` で権限を設定してください。  
- `sudo brew services` で開始されたサービスにはこのファイルは使用されません。

設定を編集した後はサービスを再起動します：`brew services restart beszel-agent`

もし設定がまだ `~/.config/beszel/beszel-agent.env` にある場合は、[henrygd/beszel tap からの移行](./agent-installation#homebrew-migration) を参照してください。

### Systemd

サービス設定は通常 `/etc/systemd/system/beszel-agent.service` にあります。`[Service]` セクションで環境変数を直接 `Environment="KEY=VALUE"` と指定するか、`EnvironmentFile=PATH` で環境ファイルを読み込むことができます。

別の方法として、`systemctl edit beszel` または `systemctl edit beszel-agent` を使用して変更用のオーバーライドファイルを作成できます ([指示](https://docs.fedoraproject.org/en-US/quick-docs/systemd-understanding-and-administering/#_modifying_existing_systemd_services))。

`KEY_FILE` と `TOKEN_FILE` を使用して保護されたファイルからシークレットを読み込むことも可能です（[issue #1627](https://github.com/henrygd/beszel/issues/1627) 参照）。

設定を編集した後は、設定をリロードして再起動します：

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent # or beszel for the hub
```

### バイナリ直接実行

環境変数をコマンドライン引数として含めます。例：`MEM_CALC=htop ./beszel-agent`。
