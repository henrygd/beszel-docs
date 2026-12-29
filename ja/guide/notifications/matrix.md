# Matrix

<https://shoutrrr.nickfedor.com/services/chat/matrix/>

## URL 形式

<span class="bk">matrix://**`user`**:***@**`host`**:**`port`**/[?rooms=**`!roomID1`**[,**`roomAlias2`**]][&disableTLS=yes]</span>

## URL フィールド

- `User` - アクセストークン使用時のユーザー名または空<br>
  Default: empty<br>
  URL part: <code>matrix://<strong>user</strong>:password@host/</code>

- `Password` - パスワードまたはアクセストークン (必須)<br>
  URL part: <code>matrix://user:<strong>password</strong>@host/</code>

- `Host` (Required)<br>
  URL part: <code>matrix://user:password@<strong>host</strong>/</code>

## クエリ パラメータ

プロパティは URL クエリパラメータで指定できます: `?key=value&key=value` など。

- **DisableTLS**<br>
  Default: ❌ No

- **Rooms** - ルームエイリアス、または ! プレフィックス、ルーム ID<br>
  Default: empty<br>
  Aliases: room

## 認証

`user` が指定されていない場合、`password` は認証トークンとして扱われます。これは、どのようなログインでも
サーバーのフローに関わらず、手動でトークンを取得できれば、Shoutrrr はそれを使用できます。

### パスワード ログイン フロー

`user` と `password` が指定された場合、サーバーがサポートしていれば `m.login.password` ログインフローが試行されます。

## ルーム

`rooms` が指定されていない場合、サービスはユーザーが現在参加しているすべてのルームにメッセージを送信します。

それ以外の場合、サービスは指定されたルームにのみメッセージを送信します。ユーザーがどのルームにも参加していない場合、
招待されていれば、自動的にその招待を受け入れます。

**注意**: サービスは `rooms` に明示的に指定されていない限り、どのルームにも参加しません。ユーザーに参加させる必要がある場合、
`rooms` を明示的に設定した通知を一度送信することで参加させられます。

### ルーム検索

`rooms` に指定されたルームは、`!` で始まっていればルーム ID として扱われ、ルームを直接識別するために使用されます。もし
そのようなプレフィックスがない（または正しくエスケープされた `#` を使用する）場合、代わりにエイリアスとして扱われ、ディレクトリ
lookup は対応する ID を解決するために使用されます。

**注**: チャンネルエイリアスにエスケープされていない `#` を使用しないでください。これは URL の `fragment` 部分として扱われます。
省略するか、URL エンコードしてください。例: `rooms=%23alias:server` または `rooms=alias:server`

### TLS

サーバーで TLS が有効でない場合、`disableTLS=yes` を指定することで無効化できます。これは実質的に
API 呼び出しで `https` の代わりに `http` を使用します。
