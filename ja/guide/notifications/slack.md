# Slack

Slack 通知サービスは、[Slack Webhooks](https://api.slack.com/messaging/webhooks) または [Bot API](https://api.slack.com/methods/chat.postMessage) のいずれかを使用してメッセージを送信します。

_token_ と _channel_ の取得方法については、[guides](https://shoutrrr.nickfedor.com/v0.14.1/guides/slack/) を参照してください。

<https://shoutrrr.nickfedor.com/services/chat/slack/>

## URL 形式

トークンは種類を示すプレフィックスを使用し、通常は `hook`（Webhooks 用）または `xoxb`（Bot API 用）のいずれかです。

## URL フィールド

- **Token** - API Bot トークン（必須）<br>
  URL 部分: <code>slack://<strong>token:token</strong>@channel/</code>

- **Channel** - メッセージ送信先チャンネル（Cxxxxxxxxxx 形式、必須）<br>
  URL 部分: <code>slack://token:token@<strong>channel</strong>/</code>

## クエリパラメータ

クエリパラメータでプロパティを指定できます: `?key=value&key=value` など。

- **BotName** - Bot 名<br>
  デフォルト: 空
  エイリアス: username

- **Color** - メッセージ左枠の色<br>
  デフォルト: 空

- **Icon** - 絵文字または URL をアイコンとして使用（http(s):// プレフィックスの有無で判定）<br>
  デフォルト: 空
  エイリアス: icon_emoji, icon_url

- **ThreadTS** - 親メッセージの ts 値（スレッドで返信メッセージとして送信する場合）<br>
  デフォルト: 空

### カラー形式

`color` プロパティの形式は [slack のドキュメント](https://api.slack.com/reference/messaging/attachments#fields) に従いますが、URL に含める場合は `#` を `%23` にエスケープする必要があります。

したがって <span style="background:#BADA55;width:.9em;height:.9em;display:inline-block;vertical-align:middle"></span><code>#BADA55</code> は `%23BADA55` などになります。

## 例

### Bot API

<span class="bk">slack://xoxb:***@C001CH4NN3L?color=good&title=Great+News&icon=man-scientist&botname=Shoutrrrbot</span>

### Webhook

<span class="bk">slack://hook:***@webhook?color=good&title=Great+News&icon=man-scientist&botname=Shoutrrrbot</span>
`
