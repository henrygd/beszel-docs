# Gotify

<https://shoutrrr.nickfedor.com/services/push/gotify/>

## URL 形式

<span class="bk">gotify://<strong>`host`</strong>:<strong>`port`</strong>/path/<strong>`token`</strong></span>

## URL フィールド

- **ホスト** - サーバーホスト名（および必要に応じてポート）（**必須**）  
  URL 部分: <code class="service-url">gotify://<strong>host</strong>:<strong>port</strong>/path/token</code>
- **パス** - サーバーサブパス  
  デフォルト: _空_  
  URL 部分: <code class="service-url">gotify://host:port/<strong>path</strong>/token</code>
- **トークン** - アプリケーショントークン（**必須**）  
  URL 部分: <code class="service-url">gotify://host:port/path/<strong>token</strong></code>

## クエリパラメータ

プロパティは URL クエリパラメータで提供できます: `?key=value&key=value` など。

- **DisableTLS**  
  デフォルト: ❌ `No`

- **Priority**  
  デフォルト: `0`

## 例

::: tip 一般的な使用例
<span class="bk">gotify://gotify.example.com:443/AzyoeNS.D4iJLVa/?priority=1</span>
:::

::: tip サブパス使用時
<span class="bk">gotify://example.com:4.com/path/to/gotify/AzyoeNS.D4iJLVa/?priority=0</span>
:::

## 例外

Gotify 3.x を使用し、トークンに「gtfya.」が付与される場合（例: 'gtfya.AzyoeNS.D4iJLVa'）は、汎用通知構文を使用する必要があり、gotify 通知構文は使用できません。

例: generic://gotify.yourdomain.com/message?token=gtfya.AzyoeNS.D4iJLVa&@content-type=application/json&template=json

注: 汎用構文を使用する場合、Shoutrrr は HTTPS での通信を想定しています。
