# Telegram

<https://shoutrrr.nickfedor.com/services/chat/telegram/>

## URL 形式

<span class="bk">telegram://**`token`**@telegram?chats=**`channel-1`**[,__`chat-id-1`__,...]</span>

## URL フィールド

- **Token** - API Bot トークン (必須)<br>
  URL 部分: <code>telegram://<strong>token</strong>@telegram/</code>

## クエリパラメータ

- **Chats** - チャット ID またはチャンネル名 (@channel-name 使用) (必須)<br>
  エイリアス: channels

- **Notification** - 無効の場合、メッセージをサイレントに送信<br>
  デフォルト: `Yes`

- **ParseMode** - テキストメッセージの解析方法<br>
  デフォルト: `None`<br>
  可能な値: `None`, `Markdown`, `HTML`, `MarkdownV2`

- **Preview** - 無効の場合、URL のウェブページプレビューは表示されません<br>
  デフォルト: `Yes`

## Telegram のトークン取得

[the botfather](https://core.telegram.org/bots#6-botfather) と話してください。

## 対象チャット/チャンネルの特定

`chats` パラメータは 1 つ以上の `Chat ID` または `channel name` で構成されます。

### 公開チャンネル

チャンネル名は telegram クライアントの `Channel info` セクションで取得できます。
リンクの `t.me/` プレフィックスを `@` に置き換えてください。

注意事項:

- チャンネル名は `@` でプレフィックス付けして識別します。

- チャンネルが招待リンク (`t.me/+` で始まる) のみの場合、その Chat ID を使用します (以下参照)。

- `message_thread_id` パラメータ (例: [参照](https://core.telegram.org/bots/api#sendmessage)) を `$chat_id:$message_thread_id` の形式で追加できます。詳細は [こちら](https://stackoverflow.com/questions/74773675/how-to-get-topic-id-for-telegram-group-chat/75178418#75178418) を参照してください。

### チャット

プライベートチャンネル、グループチャット、プライベートチャットは `Chat ID` で識別されます。
これらは通常 telegram クライアントでは見えません。
取得する最も簡単な方法は `shoutrrr generate telegram` コマンドを使用することです。これにより対象チャットを含む URL の作成手順が案内されます。

::: tip
`containrrr/shoutrrr` イメージを docker で実行すれば、CLI のダウンロードやインストールなしで実行できます:
<code>docker run --rm -it containrrr/shoutrrr generate telegram</code>
:::

### @shoutrrrbot への問い合わせ

別の取得方法は対象チャットのメッセージを [@shoutrrrbot](https://t.me/shoutrrrbot) に転送することです。

転送されたメッセージが投稿されたチャットの Chat ID を返信します。

グループチャットでは正しく動作しないことに注意してください。メッセージはユーザーによる投稿として扱われ、特定のチャット内ではありません。
代わりに @shoutrrrbot をグループチャットに招待し、メッセージの先頭に @shoutrrrbot を付けて送信してください。その後ボットをグループから除外できます。

ボットは常にオンラインである必要があります。GCP の無料枠を超える使用の場合を除きます。
ソースコードは [github.com/containrrr/shoutrrrbot](https://github.com/containrrr/shoutrrrbot) で入手可能です。

## 任意パラメータ

URL で `notification`、`preview`、`parsemode` パラメータを任意に指定できます:

<span class="bk">telegram://token@telegram/?channels=channel&**`notification`**=no&**`preview`**=false&**`parsemode`**=html</span>

詳細は [telegram のドキュメント](https://core.telegram.org/bots/api#sendmessage) を参照してください。

::: tip
`preview` と `notification` は API の対応項目 (`disable_web_page_preview` と `disable_notification`) と逆になっています
:::

### Parse Mode とタイトル

Parse Mode が指定された場合、メッセージは対応するセクションに従ってエスケープする必要があります。
[Formatting options](https://core.telegram.org/bots/api#formatting-options) を参照してください。

タイトルが指定された場合、メッセージの先頭に付加されますが、これは `HTML` Parse Mode のみでサポートされます。
Parse Mode が指定されていない場合、メッセージは `HTML` としてエスケープされ送信されます。

Markdown モードのエスケープは正しく行うのが難しいため、`HTML` Parse Mode の使用が推奨されます。
