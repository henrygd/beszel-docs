# Zulip Chat

<https://shoutrrr.nickfedor.com/services/chat/zulip/>

## URLフォーマット

shoutrrr サービスの URL は次のようになるはずです:

<span class="bk">zulip://**`botmail`**:***@**`host`**/?stream=**`stream`**&topic=**`topic`**</span>

## URLフィールド

- **BotMail** - Bot メールアドレス（必須）<br>
  URL部分: <code>zulip://<strong>botmail</strong>:botkey@host:port/</code>

- **BotKey** - APIキー（必須）<br>
  URL部分: <code>zulip://botmail:<strong>botkey</strong>@host:port/</code>

- **Host** - APIサーバーホスト名（必須）<br>
  URL部分: <code>zulip://botmail:***@<strong>host:port</strong>/</code>

## クエリパラメータ

パラメータは URL を通じて `?key=value&key=value` などで供給できます。

- **Stream**<br>
  デフォルト: 空

## 例

::: tip メモ
**`botmail`** はメールアドレスであるため、`@` を URL エスケープして `%40` にする必要があります。
:::

<pre class="bk">zulip://my-bot%40zulipchat.com:***@example.zulipchat.com?stream=foo&topic=bar</pre>
