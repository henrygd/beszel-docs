# Google Chat

<https://shoutrrr.nickfedor.com/services/chat/googlechat/>

## URL 形式

Google Chat の受信 Webhook URL は次のようになります。

<span class="bk">http<span>s://chat.</span>googleapis.com/v1/spaces/**`FOO`**/messages?key=**`bar`**&token=**`baz`**</span>

shoutrrr サービス URL は次のようになります。

<span class="bk">googlechat://chat.googleapis.com/v1/spaces/**`FOO`**/messages?key=**`bar`**&token=**`baz`**</span>

言い換えると、`https` を `googlechat` に置き換えた受信 Webhook URL です。

Google Chat は以前 Hangouts Chat と呼ばれていました。サービス URL で `hangouts` を `googlechat` の代わりに使用することは引き続きサポートされていますが、廃止予定です。

## Google Chat で受信 webhook を作成する

1. Shoutrrr を追加したい部屋を開き、チャットルームメニューを開きます。

<a href="/image/googlechat/hangouts-1.png" target="_blank">
   <img src="/image/googlechat/hangouts-1.png" alt="Screenshot 1: Open the chat room menu" />
</a>

2. 次に _Configure webhooks_ をクリックします。

<a href="/image/googlechat/hangouts-2.png" target="_blank">
   <img src="/image/googlechat/hangouts-2.png" alt="Screenshot 2: Click on Configure webhooks" />
</a>

3. ウェブフックに名前を付けて保存します。

<a href="/image/googlechat/hangouts-3.png" target="_blank">
   <img src="/image/googlechat/hangouts-3.png" alt="Screenshot 3: Name the webhook and save" />
</a>

4. URL をコピーします。

<a href="/image/googlechat/hangouts-4.png" target="_blank">
   <img src="/image/googlechat/hangouts-4.png" alt="Screenshot 4: Copy the webhook URL" />
</a>

5. `https` を `googlechat` に置き換えてサービス URL をフォーマットします。
