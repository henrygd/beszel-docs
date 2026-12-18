# チーム

<https://shoutrrr.nickfedor.com/services/chat/teams/>

::: warning 新しい webhook URL 形式のみ

Shoutrrr は、組織固有のドメインを使用した新しい Teams webhook URL 形式のみをサポートしています。

組織ドメインは以下で指定する必要があります:

<span class="bk">?host=example.webhook.office.com</span>

`example` は組織の短縮名です。

レガシー webhook 形式（例: `outlook.office.com`）はサポートされなくなりました。

:::

## URL フォーマット

<span class="bk">teams://<strong><code>group</code></strong>@<strong><code>tenant</code></strong>/<strong><code>altId</code></strong>/<strong><code>groupOwner</code></strong>/<strong><code>extraId</code></strong>?<strong><code>host</code></strong>=<strong><code>organization</code></strong>.webhook.office.com[&<strong><code>color</code></strong>=color]</span>

Where:

- `group`: webhook URL の最初の UUID コンポーネント。  
- `tenant`: webhook URL の 2 番目の UUID コンポーネント。  
- `altId`: webhook URL の 3 番目のコンポーネント（16 進文字列）。  
- `groupOwner`: webhook URL の 4 番目の UUID コンポーネント。  
- `extraId`: webhook URL の末尾の 5 番目コンポーネント。  
- `organization`: webhook ドメインの組織名（必須）。  
- `color`: メッセージカードのオプションの 16 進カラーコード（例: `FF0000`（赤））。

## ウェブフックの設定

Microsoft Teams 通知サービスを使用するには、カスタム受信ウェブフックを設定する必要があります。[この Microsoft ガイド](https://learn.microsoft.com/en-us/microsoftteams/platform/webhooks-and-connectors/how-to/add-incoming-webhook#create-an-incoming-webhook) の手順に従ってください。

## トークンの抽出

トークンはウェブフック URL から抽出されます:

<span class="bk">https://<b>&lt;organization&gt;</b>.webhook.office.com/webhookb2/<b>&lt;group&gt;</b>@<b>&lt;tenant&gt;</b>/IncomingWebhook/<b>&lt;altId&gt;</b>/<b>&lt;groupOwner&gt;</b>/<b>&lt;extraId&gt;</b></span>

ウェブフック URL のすべての部分が必要です:

- `organization`: 組織名（例: `contoso`）。  
- `group`: 最初の UUID コンポーネント。  
- `tenant`: 2 番目の UUID コンポーネント。  
- `altId`: 3 番目のコンポーネント（16 進文字列）。  
- `groupOwner`: 4 番目の UUID コンポーネント。  
- `extraId`: 5 番目のコンポーネント。

## 例

```ini
# 元のウェブフック URL:
https://contoso.webhook.office.com/webhookb2/111111...Ex05

# Shoutrrr URL:
teams://11111111-4444-4444-8444-cccccccccccc@22222222-4444-4444-8444-cccccccccccc/33333333012222222222333333333344/44444444-4444-4444-8444-cccccccccccc/V2ESyij_gAljSoUQHvZoZYzlpAoAXExyOl26dlf1xHEx05?host=contoso.webhook.com&color=FF0000
```

この例では `color=FF0000` が赤テーマを設定しています。
