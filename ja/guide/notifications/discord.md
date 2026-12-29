# Discord

<https://shoutrrr.nickfedor.com/services/chat/discord/>

## URL フォーマット

あなたの Discord Webhook-URL は以下のようになります:

<span class="bk">https<span>:</span>//discord<span>.com</span>/api/webhooks/**`webhookid`**/**`token`**</span>

shoutrrr サービス URL は以下のようになります:

<span class="bk">discord://**`token`**@**`webhookid`**</span>

## URL フィールド

- **Token**（必須）  
  URL 部分: <code class="service-url">discord://<strong>token</strong>@webhookid/</code>
- **WebhookID**（必須）  
  URL 部分: <code class="service-url">discord://token@<strong>webhookid</strong>/</code>

## クエリパラメータ

Props は URL クエリ パラメータを通じて供給できます: `?key=value&key=value` など。

- **Avatar** - デフォルトの Webhook アバターを指定された URL で上書きします  
  Default: _empty_  
  Aliases: `avatarurl`

- **Color** - プレーンメッセージの左ボーダーの色  
  Default: `0x50D9ff`

- **ColorDebug** - デバッグメッセージの左ボーダーの色  
  Default: `0x7b00ab`

- **ColorError** - エラーメッセージの左ボーダーの色  
  Default: `0xd60510`

- **ColorInfo** - インフォメッセージの左ボーダーの色  
  Default: `0x2488ff`

- **ColorWarn** - 警告メッセージの左ボーダーの色  
  Default: `0xffc441`

- **JSON** - メッセージ全体を JSON ペイロードとして送信するかどうか（'content' フィールドの代わりに使用）  
  Default: ❌ `No`

- **SplitLines** - 各行を別々の埋め込み項目として送信するかどうか  
  Default: ✔ `Yes`

- **Username** - デフォルトの Webhook ユーザー名を上書きします  
  Default: _empty_

## Discord での Webhook 作成

1. チャンネル設定を開くには、チャンネル名の横にある歯車アイコンをまずクリックします。

<a href="/image/discord/sc-1.png" target="_blank">
   <img src="/image/discord/sc-1.png" alt="Screenshot 1: Open channel settings" />
</a>

2. 左側のメニューで _Integrations_ をクリックします。

<a href="/image/discord/sc-2.png" target="_blank">
   <img src="/image/discord/sc-2.png" alt="Screenshot 2: Click on Integrations" />
</a>

3. 右側のメニューで _Create Webhook_ をクリックします。

<a href="/image/discord/sc-3.png" target="_blank">
   <img src="/image/discord/sc-3.png" alt="Screenshot 3: Click on Create Webhook" />
</a>

4. 名前、チャンネル、アイコンを設定し、_Copy Webhook URL_ ボタンをクリックします。

<a href="/image/discord/sc-4.png" target="_blank">
   <img src="/image/discord/sc-4.png" alt="Screenshot 4: Copy Webhook URL" />
</a>

5. _Save Changes_ ボタンを押します。

<a href="/image/discord/sc-5.png" target="_blank">
   <img src="/image/discord/sc-5.png" alt="Screenshot 5: Save Changes" />
</a>

6. サービス URL をフォーマットします:

<pre class="bk">
https://discord.com/api/webhooks/693853386302554172/W3dE2O...KjhJ
                                 └────────────────┘ └──────────────────────────────────────────────────────────────────┘
                                     webhook id                                    token

discord://W3dE2OZz4C13_4z_uHfDOoC7BqTW288s-z1ykqI0iJnY_HjRqMGO8Sc7YDqvf_KVKjhJ@693853386402554172
          └──────────────────────────────────────────────────────────────────┘ └────────────────┘
                                          token                                    webhook id
</pre>
