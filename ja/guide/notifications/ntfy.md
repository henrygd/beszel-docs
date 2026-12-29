# Ntfy

<https://docs.ntfy.sh/publish/>

<https://shoutrrr.nickfedor.com/services/push/ntfy/>

## URL 形式

認証はユーザー名とパスワード、またはアクセストークンを使用して行うことができます。

### ユーザー名とパスワード

<span class="bk">ntfy://**`username`**:***@**`host`**/**`topic`**</span>

### アクセストークン

アクセストークンを使用する場合、ユーザー名やパスワードは不要です。

<span class="bk">ntfy://:***@**`host`**/**`topic`**</span>

> アクセストークンの直前のコロンに注意してください。

### アクセストークン（代替フォーマット） 

標準のアクセストークン形式が機能しない場合はこのフォーマットを使用してください。

<span class="bk">generic+https://**`host`**/**`topic`**?@authorization=Bearer+**`accesstoken`**</span>

## URL フィールド

- **ユーザー名** - 認証ユーザー名<br>
  デフォルト: 空<br>
  URL 部分: <code>ntfy://<strong>username</strong>:password@host/topic</code>

- **パスワード** - 認証パスワード<br>
  デフォルト: 空<br>
  URL 部分: <code>ntfy://username:<strong>password</strong>@host/topic</code>

- **アクセストークン** - 認証アクセストークン<br>
  デフォルト: 空<br>
  URL 部分: <code>ntfy://:<strong>accesstoken</strong>@host/topic</code>

- **ホスト** - サーバーのホスト名とポート<br>
  デフォルト: ntfy.sh<br>
  URL 部分: <code>ntfy://username:password@<strong>host</strong>/topic</code>

- **トピック** - 対象トピック名（必須）<br>
  URL 部分: <code>ntfy://username:password@host/<strong>topic</strong></code>

## クエリパラメータ

- **Actions** - カスタムユーザーアクションボタン（通知用）、詳細は https://docs.ntfy.sh/publish/#action-buttons<br>
  デフォルト: 空

- **Attach** - 添付ファイルの URL、詳細は attach via URL<br>
  デフォルト: 空

- **Cache** - メッセージをキャッシュ<br>
  デフォルト: ✔ はい

- **Click** - 通知がクリックされたときに開くウェブサイト<br>
  デフォルト: 空

- **Delay** - 遅延配信のタイムスタンプまたは期間、詳細は https://docs.ntfy.sh/publish/#scheduled-delivery<br>
  デフォルト: 空

- **Email** - メール通知用のメールアドレス<br>
  デフォルト: 空

- **Filename** - 添付ファイルのファイル名<br>
  デフォルト: 空

- **Firebase** - Firebase に送信<br>
  デフォルト: ✔ はい

- **Icon** - 通知アイコンとして使用する URL<br>
  デフォルト: 空

- **Priority** - メッセージの優先度（1=最小、3=デフォルト、5=最大）<br>
  デフォルト: デフォルト<br>
  可能な値: 最小、低、デフォルト、高、最大

- **Scheme** - サーバープロトコル、http または https<br>
  デフォルト: https

- **Tags** - タグのリスト（絵文字にマッピング可能）<br>
  デフォルト: 空
