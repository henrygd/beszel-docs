# 汎用ウェブフック

汎用サービスは、`POST` リクエストでメッセージを受信できるターゲットであれば、Shoutrrr が明示的に対応していないものにも使用できます。

場合によっては、ペイロードを解釈するために受信側でのカスタマイズや、ペイロードを修正する中間プロキシの使用が必要です。

<https://shoutrrr.nickfedor.com/services/specialized/generic/>

## URL フォーマット

<span class="bk">generic://example.com</span>

## カスタムヘッダー

追加のヘッダーが追加される結果となります:

Using

<span class="bk">generic://example.com?@acceptLanguage=tlh-Piqd</span>

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

```http
Accept-Language: tlh-Piqd
```

## JSON テンプレート

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

### 例

```json
{
  "title": "Foo CPU above threshold",
  "message": "CPU averaged 63.53% for the previous 10 minutes."
}
```

### デフォルトキーの変更

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

<span class="bk">generic://example.com?template=json&titlekey=subject&messagekey=content</span>

```json
{
  "subject": "Foo CPU above threshold",
  "content": "CPU averaged 63.53% for the previous 10 minutes."
}
```

## カスタムデータフィールド

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

### 例

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

```json
{
  "title": "Foo CPU above threshold",
  "message": "CPU averaged 63.53% for the previous 10 minutes.",
  "free": "palestine"
}
```

## フォワードされたクエリ変数

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します
代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

### 例

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します
代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します

代わりにエスケープした場合、`generic://example.com/api/v1/postStuff?_contenttype=text/plain` は POST メッセージを送信します
`https://example.com/api/v1/postStuff?contenttype=text/plain` に `Content-Type: application/json` ヘッダーを使用して (デフォルトのため)。

## クエリパラメータ

- **ContentType** - Content-Type ヘッダーの値  
  デフォルト: `application/json`

- **DisableTLS**  
  Default: ❌ `No`

- **MessageKey** - メッセージ値に使用されるキー  
  Default: `message`

- **RequestMethod**  
  Default: `POST`

- **Template** - リクエストペイロード作成に使用されるテンプレート  
  Default: _empty_

- **TitleKey** - タイトル値に使用されるキー  
  Default: `title`
