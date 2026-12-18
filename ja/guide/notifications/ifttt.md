# IFTTT

<https://shoutrrr.nickfedor.com/services/push/ifttt/>

## URLフォーマット

<span class="bk">ifttt://**`webhookid`**/?events=**`event1`**[,__`event2`__,...]&value1=**`value1`**&value2=**`value2`**&value3=**`value3`**</span>

## URLフィールド

- **WebHookID** (**必須**)  
  URL部分: <code class="service-url">ifttt://<strong>webhookid</strong>/</code>

## クエリパラメータ

プロパティはURLクエリパラメータで提供できます: `?key=value&key=value` など。

- **Events** (**必須**)

- **UseMessageAsValue** - 対応する value フィールドを通知メッセージに設定  
  デフォルト: `2`

- **UseTitleAsValue** - 対応する value フィールドを通知タイトルに設定  
  デフォルト: `0`

- **Value1**  
  デフォルト: _空_

- **Value2**  
  デフォルト: _空_

- **Value3**  
  デフォルト: _空_
