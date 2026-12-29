# Mattermost

<https://shoutrrr.nickfedor.com/services/chat/mattermost/>

## URL 形式

<span class="bk">mattermost://[__`username`__@]**`mattermost-host`**/**`token`**⟨/**`channel`**][?icon=__`smiley`__&disabletls=__`yes`__]</span>

## URL フィールド

- **UserName** - ウェブフックユーザーの上書き<br>
  デフォルト: 空<br>
  URL 部分: <code>mattermost://<strong>username</strong>@host:port/token/channel</code>

- **Host** - Mattermost サーバーホスト (必須)<br>
  URL 部分: <code>mattermost://username@<strong>host</strong>:port/token/channel</code>

- **Token** - ウェブフックトークン (必須)<br>
  URL 部分: <code>mattermost://username@host:port/<strong>token</strong>/channel</code>

- **Channel** - ウェブフックチャンネルの上書き<br>
  デフォルト: 空<br>
  URL 部分: <code>mattermost://username@host:port/token/<strong>channel</strong></code>

## クエリパラメータ

プロパティは URL クエリパラメータで指定できます: `?key=value&key=value` など。

- **DisableTLS**<br>
  デフォルト: ❌ `No`

- **Icon** - 絵文字または URL をアイコンに使用 (`http(s)://` プレフィックスの有無で判定)<br>
  デフォルト: 空<br>
  別名: `icon_emoji`, `icon_url`

## MatterMost でウェブフックを作成する

1. メニューの _Integrations_ をクリックして Integrations ページを開く

<a href="/image/mattermost/1.png" target="_blank">
   <img src="/image/mattermost/1.png" alt="スクリーンショット 1: Integrations ページを開く" />
</a>

2. _Incoming Webhooks_ をクリック

<a href="/image/mattermost/2.png" target="_blank">
   <img src="/image/mattermost/2.png" alt="スクリーンショット 2: Incoming Webhooks をクリック" />
</a>

3. _Add Incoming Webhook_ をクリック

<a href="/image/mattermost/3.png" target="_blank">
   <img src="/image/mattermost/3.png" alt="スクリーンショット 3: Add Incoming Webhook をクリック" />
</a>

4. ウェブフック情報を入力して _Save_ をクリック

<a href="/image/mattermost/4.png" target="_blank">
   <img src="/image/mattermost/4.png" alt="スクリーンショット 4: ウェブフック情報を入力して _Save_ をクリック" />
</a>

5. 正しく設定できていれば、MatterMost が新しく作成したウェブフックの _URL_ を表示

<a href="/image/mattermost/5.png" target="_blank">
   <img src="/image/mattermost/5.png" alt="スクリーンショット 5: 新しく作成したウェブフックの _URL_ を表示" />
</a>

6. サービス URL の形式を整える

<pre class="bk">
https://your-domain.com/hooks/bywsw8zt5jgpte3nm65qjiru6h
                              └────────────────────────┘
                                        token
mattermost://your-domain.com/bywsw8zt5jgpte3nm65qjiru6h
                             └────────────────────────┘
                                       token
</pre>

## 追加の URL 設定

Mattermost は、ウェブフック設定と比較して別のユーザーまたは別チャンネルへ投稿する機能を提供します。

これを行うには、サービス URL に _user_ および/または _channel_ を追加します。

<pre class="bk">
mattermost://shoutrrrUser@your-domain.com/bywsw8zt5jgpte3nm65qjiru6h/shoutrrrChannel
             └──────────┘                 └────────────────────────┘ └─────────────┘
                 user                               token                channel
</pre>

<!-- ## コード経由でパラメータを渡す

必要に応じて、`send` 関数にパラメータを渡すことも可能です。
<br/>
以下の例は、現在サポートされているすべてのパラメータを含んでいます。

```go
params := (*types.Params)(
	&map[string]string{
		"username": "overwriteUserName",
		"channel": "overwriteChannel",
        "icon": "overwriteIcon",
	},
)

service.Send("this is a message", params)
```

この場合、URL で渡したオプションはすべて上書きされます。 -->
