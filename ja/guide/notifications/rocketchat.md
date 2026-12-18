# Rocket.chat

<https://shoutrrr.nickfedor.com/services/chat/rocketchat/>

## URL 形式

<span class="bk">rocketchat://[__`username`__@]**`rocketchat-host`**/**`token`**⟨/__`channel`&#124;`@recipient`__]</span>

## URL フィールド

- **UserName** - Webhook ユーザーを上書き<br>
  Default: 空<br>
  URL 部分: <code>rocketchat://<strong>username</strong>@host:port/token/channel</code>

- **Host** - Rocket.chat サーバーホスト (Required)<br>
  URL 部分: <code>rocketchat://username@<strong>host</strong>:port/token/channel</code>

- **Port** - Rocket.chat サーバーポート (Required)<br>
  URL 部分: <code>rocketchat://username@host:<strong>port</strong>/token/channel</code>

- **TokenA** - Rocket.chat サーバートークン (Required)<br>
  URL 部分: <code>rocketchat://username@host:port/<strong>tokenA</strong>/tokenB/channel</code>

- **TokenB** - Rocket.chat サーバートークン (Required)<br>
  URL 部分: <code>rocketchat://username@host:port/tokenA/<strong>tokenB</strong>/channel</code>

- **Channel** - Rocket.chat チャンネル (Required)<br>
  URL 部分: <code>rocketchat://username@host:port/tokenA/tokenB/<strong>channel</strong></code>

## Rocket.chat で Webhook を作成する

1. Administration メニューをクリックしてチャット管理を開く

<a href="/image/rocketchat/1.png" target="_blank">
   <img src="/image/rocketchat/1.png" alt="スクリーンショット 1: Rocket.chat Administration" />
</a>

2. Integrations を開き、New をクリック

<a href="/image/rocketchat/2.png" target="_blank">
   <img src="/image/rocketchat/2.png" alt="スクリーンショット 2: Rocket.chat Integrations" />
</a>

3. Webhook の情報を入力して _Save_ をクリック。統合を有効にするのを忘れないでください。

<a href="/image/rocketchat/3.png" target="_blank">
   <img src="/image/rocketchat/3.png" alt="スクリーンショット 3: Rocket.chat Webhook" />
</a>

4. すべて正しく完了していれば、Rocket.chat が新しく作成した Webhook の _URL_ と _Token_ を提供します。

<a href="/image/rocketchat/4.png" target="_blank">
   <img src="/image/rocketchat/4.png" alt="スクリーンショット 4: Rocket.chat Webhook" />
</a>

5. サービス URL の形式を整える

<pre class="bk">
rocketchat://your-domain.com/8eGdRzc9r4YYNyvge/2XYQcX9NBwJBKfQnphpebPcnXZcPEi32Nt4NKJfrnbhsbRfX
                             └────────────────────────────────────────────────────────────────┘
                                                           token
</pre>

## 追加の URL 設定

Rocket.chat は、Webhook 設定と比較して、別のユーザーや別のチャンネル / ユーザーへの投稿機能を提供します。

これを行うには、サービス URL に _sender_ および/または _channel_ / _receiver_ を追加します。

<pre class="bk">
rocketchat://shoutrrrUser@your-domain.com/8eGdRzc9r4YYNyvge/2XYQcX9NBwJBKfQnphpebPcnXZcPEi32Nt4NKJfrnbhsbRfX/shoutrrrChannel
             └─────────────────────────────────────────────────────────────────────┘ └─────────────────────────────────────────────────────┘ └─────────────┘
                sender                                                   token                                   channel

rocketchat://shoutrrrUser@your-domain.com/8eGdRzc9r4YYNyvge/2XYQcX9NBwJBKfQnphpebPcnXZcPEi32Nt4NKJfrnbhsbRfX/@shoutrrrReceiver
             └────────────────────────────────────────────────────────────────┘ └────────────────────────────────────────────────────────────────┘ └───────────────┘
                sender                                                   token                                    receiver
</pre>

詳細は公式ガイドを参照してください [official guide](https://docs.rocket.chat/guides/administrator-guides/integrations)。
