# MCP サーバー

ハブにはオプションの [Model Context Protocol](https://modelcontextprotocol.io)（MCP）サーバーが含まれており、Claude Code、Cursor、VS Code などの AI アシスタントが監視データを読み取れるようになります。「どのコンテナが最もメモリを使っている？」「昨夜 NAS の CPU が急上昇した原因は？」といった質問をすると、アシスタントが Beszel から答えを調べます。

MCP サーバーにはハブのバージョン `0.22.0` 以降が必要です。読み取り専用のため、アシスタントはデータを閲覧できますが、設定の変更、システムの追加や削除、システム上でのコマンド実行はできません。

## サーバーを有効にする {#enable}

サーバーはデフォルトで無効です。ハブの環境変数 `MCP` を `true` に設定して再起動してください:

::: code-group

```yaml [docker-compose.yml]
services:
  beszel:
    image: henrygd/beszel
    environment:
      - BESZEL_HUB_MCP=true
```

```bash [Binary]
BESZEL_HUB_MCP=true ./beszel serve
```

:::

サーバーは、ハブの URL に `/mcp` を付けたアドレスで利用できます（例: `https://beszel.example.com/mcp`）。[ハブをサブパスで提供している](./reverse-proxy)場合は、サブパスも含めてください: `https://example.com/beszel/mcp`。

## API キーを作成する {#api-key}

アシスタントは API キーでサインインします。各ユーザーはウェブ UI の **設定 > APIキー** で自分のキーを作成します。

- キーはアカウントと同じアクセス権を持つため、アシスタントにはウェブ UI で表示されるものと同じシステムが見えます。
- 有効期限は 1 日から 1 年、または無期限を選択できます。期限付きのキーを推奨します。
- キーは一度しか表示されません。すぐに MCP クライアントにコピーしてください。
- **すべてのAPIキーを取り消す** を実行すると、作成したすべてのキーが無効になり、他のデバイスからサインアウトされます。パスワードを変更した場合も同じです。

同じキーは [REST API](./rest-api#api-キー) でも使用できます。専用ユーザーを使ってキーのアクセス範囲を制限する方法も、そちらで説明しています。

## クライアントを接続する {#connect}

クライアントは Streamable HTTP トランスポートで接続し、キーを `Authorization` ヘッダーで `Bearer <key>` として送信します。以下の例の URL と `YOUR_API_KEY` は、ご自身のものに置き換えてください。

::: code-group

```bash [Claude Code]
claude mcp add --transport http beszel https://beszel.example.com/mcp \
  --header "Authorization: Bearer YOUR_API_KEY"
```

```json [Cursor (mcp.json)]
{
  "mcpServers": {
    "beszel": {
      "url": "https://beszel.example.com/mcp",
      "headers": {
        "Authorization": "Bearer YOUR_API_KEY"
      }
    }
  }
}
```

```json [VS Code (.vscode/mcp.json)]
{
  "inputs": [
    {
      "type": "promptString",
      "id": "beszel-api-key",
      "description": "Beszel API key",
      "password": true
    }
  ],
  "servers": {
    "beszel": {
      "type": "http",
      "url": "https://beszel.example.com/mcp",
      "headers": {
        "Authorization": "Bearer ${input:beszel-api-key}"
      }
    }
  }
}
```

:::

その他のクライアントも、Streamable HTTP に対応し、カスタム `Authorization` ヘッダーを設定できれば同じように使用できます。カスタムヘッダーを送信できないクライアントは接続できません。

::: tip
ほとんどのクライアントは、キーを設定ファイルに平文で保存します。期限付きのキーを使用し、そのファイルをバージョン管理に含めないでください。
:::

## アシスタントができること {#tools}

サーバーは以下のツールを提供します。どれを呼び出すかは、質問内容に応じてアシスタントが選択します。

| ツール                  | 説明 |
| :---------------------- | :--- |
| `list_systems`          | すべてのシステムと、そのステータス、現在の CPU、メモリ、ディスク、帯域幅、温度、ロード平均、バッテリー、Wi-Fi 信号、保留中のパッケージ更新。 |
| `get_system`            | 1 つのシステムのハードウェア情報（CPU モデル、コア数、メモリ、OS、カーネル）と現在のセンサー値（すべての温度、ファン、GPU、スワップ、追加ファイルシステム）。 |
| `get_system_stats`      | 1 つのシステムの CPU、メモリ、ディスク、ネットワーク、ディスク I/O の履歴と、平均値およびピーク値。[保持期間](#history)内であれば、過去の区間を含む任意の期間を指定できます。 |
| `get_container_stats`   | 1 つのシステムのコンテナの CPU、メモリ、ネットワーク使用履歴。各コンテナの平均値、ピーク値、ピーク発生時刻を含みます。 |
| `list_containers`       | 現在の Docker / Podman コンテナのステータス、ヘルス、イメージ、CPU、メモリ、ネットワーク使用量。 |
| `list_services`         | [Systemd サービス](./systemd)の状態、CPU、メモリ使用量。 |
| `get_disk_health`       | [S.M.A.R.T. データ](./smart-data)（ステータス、温度、通電時間）と ZFS / Btrfs [ストレージプール](./storage-pools)の健康状態。 |
| `list_network_monitors` | [ネットワークモニター](./network-monitors)の最新レイテンシーと、1 時間のレイテンシーおよびパケットロス。 |
| `list_alerts`           | アラート設定と、それぞれが現在発報中かどうか。 |
| `list_alert_events`     | 発報および解決されたアラートの履歴（最大 30 日前まで）。 |

`list_containers`、`list_services`、`get_disk_health`、`list_network_monitors` はすべてのシステムを一度に検索できるため、「失敗しているサービスはある？」といった質問でシステムを 1 つずつ確認する必要はありません。

### 質問の例 {#examples}

- ダウンしているシステムはどれで、最後に確認されたのはいつ？
- すべてのシステムの中で、最もメモリを使っているコンテナはどれ？
- 故障しかけているディスクや、劣化しているストレージプールはある？
- 失敗状態の systemd サービスはある？
- 今週発報したアラートは何で、解決済み？
- `nas` の CPU が午前 3 時頃に急上昇した。原因はどのコンテナ？
- `web-1` のメモリ使用量は過去 7 日間でどう変化した？
- パケットロスが最も多いネットワークモニターはどれ？

### 履歴データ {#history}

履歴は複数の解像度で保存され、古いデータほど粗い解像度で保持されます。アシスタントは最大 30 日前まで遡れますが、詳細さは期間の開始がどれだけ前かによって変わります:

| 解像度 | 保持期間 |
| :----- | :------- |
| 1 分   | 1 時間   |
| 10 分  | 12 時間  |
| 20 分  | 24 時間  |
| 2 時間 | 7 日     |
| 8 時間 | 30 日    |

たとえば、12 時間前の急上昇を調査するアシスタントは 20 分単位のデータを取得するため、ごく短いスパイクは平均化されて見えなくなることがあります。

コンテナの履歴には CPU、メモリ、ネットワーク使用量が含まれます。コンテナのステータスとヘルスチェックは履歴として保存されません。

## アクセスとプライバシー {#access}

- アシスタントには、API キーのユーザーがウェブ UI で見られるものだけが見えます。つまり、そのユーザーに共有されたシステム、または [`SHARE_ALL_SYSTEMS`](./environment-variables#share-all-systems) が有効な場合はすべてのシステムです。アラートとアラート履歴は、そのユーザー自身のアラートに限られます。
- MCP サーバーはデータを変更しないため、`readonly` ロールのユーザーも使用できます。
- システム名、ホスト名、コンテナ名、指標など、アシスタントが読み取るデータは、クライアントが使用する AI モデルに送信されます。機密性の高いシステムを持つハブにホスト型の AI サービスを接続する前に、この点を考慮してください。

## トラブルシューティング {#troubleshooting}

**404 Not Found**: MCP サーバーが有効になっていません。`BESZEL_HUB_MCP=true` を設定してハブを再起動してください。

**401 Unauthorized**: キーがないか、無効、期限切れ、または失効しています。**設定 > APIキー** で新しいキーを作成し、クライアントが `Authorization: Bearer <key>` として送信していることを確認してください。

**リバースプロキシの問題**: プロキシが `Authorization` ヘッダーを含めて `/mcp` へのリクエストを転送していることを確認してください。

**405 Method Not Allowed**: `GET` と `DELETE` リクエストでは想定どおりの応答です。サーバーは `POST` のみを使用するため、セッションを保持せず、イベントストリームも開きません。旧式の SSE トランスポートを必要とするクライアントには対応していません。
