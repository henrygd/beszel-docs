# Signal

<https://shoutrrr.nickfedor.com/services/chat/signal/>

## URL フォーマット

<span class="bk">signal://[**`user`**[:***@]**`host`**[:__`port`__]/**`source_phone`**/**`recipient1`**[,__`recipient2`__,...]</span>

## Signal API Server 設定

Signal 通知には Signal API サーバーが必要で、登録済み Signal アカウントの代わりにメッセージを送信できます。これらの実装は **[signal-cli](https://github.com/AsamK/signal-cli)**、Signal の非公式コマンドラインインターフェース（3.8k+ スター）をベースに構築されています。

人気のオープンソース実装には以下が含まれます:

- **[signal-cli-rest-api](https://github.com/bbernhard/signal-cli-rest-api)**: signal-cli 用 REST API ラッパー for Docker
- **[secured-signal-api](https://github.com/codeshelldev/secured-signal-api)**: signal-cli-rest-api の認証とアクセス制御用セキュリティプロキシ

一般的な設定は以下を含みます:

1. **電話番号**: Signal に登録された専用電話番号
2. **API サーバー**: REST API 機能を持つサーバーの実行
3. **アカウント連携**: サーバーを Signal アカウントのサブデバイスとしてリンク
4. **オプションのセキュリティレイヤー**: プロキシによる認証とエンドポイント制限

サーバーは初期セットアップ中に SMS 認証コードを受信でき、Signal サーバーとの永続的な接続を維持する必要があります。

::: tip 設定リソース
[signal-cli-rest-api ドキュメント](https://github.com/bbernhard/signal-cli-rest-api) と [secured-signal-api ドキュメント](https://github.com/codeshelldev/secured-signal-api) の詳細な設定手順を参照してください。
:::

## URL パラメータ

### ホストとポート

- `host`: あなたの Signal API サーバーのホスト名または IP アドレス（デフォルト: localhost）
- `port`: ポート番号（デフォルト: 8080）

### 認証

Signal サービスは複数の認証方法をサポートします:

- `user`: HTTP Basic Authentication 用のユーザー名（任意）
- `password`: HTTP Basic Authentication 用のパスワード（任意）
- `token` または `apikey`: Bearer 認証用の API トークン（任意）

::: tip 認証優先順位
`token` と `user/password` の両方が提供された場合、API トークンが優先され、Bearer 認証が使用されます。これは [secured-signal-api](https://github.com/codeshelldev/secured-signal-api) が Bearer トークンを好む場合に有用です。
:::

### 発信電話番号

`source_phone` は API サーバーに登録された、国コード付きの Signal 電話番号です（例: +123****7890）。

### 宛先

宛先は以下のいずれかです:

- **電話番号**: 国コード付き（例: +0987654321）
- **グループ ID**: 形式 `group.groupId`

### TLS 設定

- `signal://` を HTTPS 用（デフォルト、推奨）に使用
- `signal://...?disabletls=yes` を HTTP（安全でない、ローカルテストのみ）用

## 例

### 単一の電話番号へ送信

```
signal://localhost:8080/+123****7890/+0987654321
```

### 複数宛先へ送信

```
signal://localhost:8080/+123****7890/+0987654321/+112****6789/group.testgroup
```

### グループへ送信

```
signal://localhost:8080/+123****7890/group.abcdefghijklmnop=
```

### 認証付き

```
signal://user:password@localhost:8080/+123****7890/+0987654321
```

### API トークン（Bearer 認証）付き

```
signal://localhost:8080/+123****7890/+0987654321?token=YOUR_API_TOKEN
```

### HTTPS の代わりに HTTP 使用

```
signal://localhost:8080/+123****7890/+0987654321?disabletls=yes
```

<!-- ## 添付ファイル

Signal サービスは base64 エンコードされた添付ファイルの送信をサポートします。`attachments` パラメータにカンマ区切りの base64 データを使用します:

```bash
# 添付ファイル付きで CLI から送信
shoutrrr send "signal://localhost:8080/+123****7890/+0987654321" \
  "Message with attachment" \
  --attachments "base64data1,base64data2"
```

!!! note "添付ファイル形式"
添付ファイルは base64 エンコードされたデータである必要があります。API サーバーが MIME タイプ検出とファイル処理を行います。 -->

## オプションパラメータ

URL クエリ文字列で追加パラメータを指定できます:

- `disabletls=yes`: HTTPS の代わりに HTTP を強制（`signals://` と同様）

## 実装ノート

Signal サービスは HTTP POST リクエストでメッセージを送信し、API サーバーの send エンドポイントに JSON ペイロード（メッセージ、送信元番号、宛先リストを含む）を送ります。サーバーは実際の Signal プロトコル通信を担当します。
