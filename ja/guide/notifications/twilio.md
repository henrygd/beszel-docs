# Twilio

<https://shoutrrr.nickfedor.com/services/sms/twilio/>

## URL 形式

<span class="bk">twilio://**`accountSID`**:***@**`fromNumber`**/**`toNumber`**⟨/**`toNumber2`**/...]</span>

## URL フィールド

- **AccountSID** - Twilio Account SID (**必須**)  
  URL 部分: <code class="service-url">twilio://<strong>accountsid</strong>:authtoken@fromnumber/tonumbers/</code>
- **AuthToken** - Twilio Auth Token (**必須**)  
  URL 部分: <code class="service-url">twilio://accountsid:<strong>authtoken</strong>@fromnumber/tonumbers/</code>
- **FromNumber** - 送信元電話番号または Messaging Service SID (**必須**)  
  URL 部分: <code class="service-url">twilio://accountsid:***@<strong>fromnumber</strong>/tonumbers/</code>
- **ToNumbers** - 宛先電話番号(複数) (**必須**)  
  URL 部分: <code class="service-url">twilio://accountsid:***@fromnumber/<strong>tonumbers</strong>/</code>

## 使い方開始

Twilio SMS サービスを利用するには、Twilio アカウントが必要です。サインアップは [twilio.com](https://www.twilio.com/) で行えます。

### 必要な認証情報

1. **Account SID** — [Twilio Console Dashboard](https://console.twilio.com/) で確認
2. **Auth Token** — [Twilio Console Dashboard](https://console.twilio.com/) で確認
3. **From Number** - アカウントの電話番号または Messaging Service SID
4. **To Number(複数)** - 1 つ以上の宛先電話番号（[E.164 形式](https://www.twilio.com/docs/glossary/what-e164)）

### 電話番号形式

電話番号は [E.164 形式](https://www.twilio.com/docs/glossary/what-e164)（例: `+155****4567`）で指定します。スペース、ハイフン、括弧、ドットなどの一般的な書式文字は自動的に除去されるため、`+1 (555) 123-4567` や `+1.555.123.4567` も受け付けられます。

### 複数宛先

同じメッセージを複数の宛先に送信するには、URL パスに追加の電話番号を指定します:

`twilio://ACXX...XX:token@+155****4567/+155****6543/+155****1111/+155****2222`

各宛先は独立した API 呼び出しとなります。1 つの宛先で配信に失敗した場合でも、残りの宛先は引き続き送信を試み、すべてのエラーがまとめて返されます。

### メッセージングサービス SID

電話番号の代わりに、[Twilio Messaging Service SID](https://www.twilio.com/docs/messaging/services) を送信元として使用できます。Messaging Service SID は `MG` で始まります:

`twilio://ACXX...XX:token@MGXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX/+155****6543`

これは、Twilio に送信元選択やオプトアウト処理を管理させたい場合や、複数の番号から送信する場合に便利です。
