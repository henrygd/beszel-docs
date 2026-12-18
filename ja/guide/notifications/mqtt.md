# MQTT

https://shoutrrr.nickfedor.com/services/push/mqtt/

## URL フォーマット

MQTT サービスは接続セキュリティのために以下の 2 つの URL スキームをサポートします:

- **`mqtt://`**: 暗号化なしの標準接続（デフォルトでポート 1883）
- **`mqtts://`**: TLS 暗号化接続（デフォルトでポート 8883）

<span class="bk">mqtt://[**`username`**[:***@]**`host`**[:**`port`**]/**`topic`**</span>

<span class="bk">mqtts://[**`username`**[:***@]**`host`**[:**`port`**]/**`topic`**</span>

## URL フィールド

- **Username** - Auth ユーザー名<br>
  デフォルト: 空<br>
  URL 部分: <code>mqtt://<strong>username</strong>:password@host:port/topic</code>

- **Password** - Auth パスワード<br>
  デフォルト: 空<br>
  URL 部分: <code>mqtt://username:<strong>password</strong>@host:port/topic</code>

- **Host** - MQTT ブローカーのホスト名<br>
  デフォルト: localhost<br>
  URL 部分: <code>mqtt://username:password@<strong>host</strong>:port/topic</code>

- **Port** - MQTT ブローカーのポート番号<br>
  デフォルト: 1883 (mqtt) または 8883 (mqtts)<br>
  URL 部分: <code>mqtt://username:password@host:<strong>port</strong>/topic</code>

- **Topic** - 対象トピック名（必須）<br>
  URL 部分: <code>mqtt://username:password@host:port/<strong>topic</strong></code>

## クエリ パラメータ

- **CleanSession** - クリーンセッションで開始<br>
  デフォルト: ✔ はい

- **ClientID** - MQTT クライアント識別子<br>
  デフォルト: shoutrrr

- **DisableTLS** - TLS 暗号化を無効化<br>
  デフォルト: ❌ いいえ

- **DisableTLSVerification** - TLS 証明書検証を無効化（自己署名証明書用）<br>
  デフォルト: ❌ いいえ

- **QoS** - サービス品質レベル（0、1、または 2）<br>
  デフォルト: 0<br>
  可能な値: 0 (AtMostOnce), 1 (AtLeastOnce), 2 (ExactlyOnce)

::: warning TLS 設定オプション

以下のオプションは TLS の動作を制御します:

- **`disabletls`**: `yes` に設定すると、`mqtts://` スキームを使用していても **暗号化なしの接続** を強制します。これはスキームの暗黙の TLS 要件を上書きします。
- **`disabletlsverification`**: `yes` に設定すると、暗号化は維持しつつ TLS 証明書検証を無効化します。自己署名証明書の場合に有用です。

:::

::: danger セキュリティ警告: サイレント TLS ダウングレード

`disabletls=yes` を `mqtts://` と組み合わせると、安全なスキームにもかかわらず暗号化なしの接続が強制されます。これは **予期しない動作** であり、トラフィックが暗号化されていると信じ込んでいる場合にサイレント ダウングレードを引き起こす可能性があります。

**推奨**: 暗号化なしの接続を意図的に希望する場合は、`mqtt://`（TLS なしスキーム）を `mqtts://` と `disabletls=yes` の組み合わせの代わりに使用してください。

:::

::: tip `disabletls=yes` を使用する場合

このオプションは特定のエッジケース向けです。例:

- **TLS 終端プロキシ**: クライアントからプロキシへの接続は TLS ですが、プロキシからブローカーへの接続は平文 MQTT の場合。例: Traefik や nginx のようなリバースプロキシが TLS を終端し、内部の MQTT ブローカーに転送する場合。
- **テスト環境**: 暗号化が不要なローカル開発環境。

:::

## 例

### 基本通知

<span class="bk">mqtt://broker.example.com/notifications</span>

### 認証あり

<span class="bk">mqtt://user:pass@broker.example.com:1883/home/alerts</span>

### セキュア接続

<span class="bk">mqtts://user:pass@broker.example.com:8883/home/alerts</span>

### Home Assistant

<span class="bk">mqtt://homeassistant.local:1883/homeassistant/notification</span>

### Mosquitto ブローカー（カスタムクライアント ID）

<span class="bk">mqtt://mosquitto.example.com:1883/sensors/alerts?clientid=shoutrrr-alerts&qos=2</span>

### 自己署名証明書

<span class="bk">mqtts://broker.local:8883/secure/alerts?disabletlsverification=yes</span>

### 完全構成

<span class="bk">mqtts://admin:secret@mqtt.example.com:8883/production/alerts?clientid=prod-shoutrrr&qos=1&retained=yes&cleansession=no</span>
