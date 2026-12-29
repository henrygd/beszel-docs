# Bark

<https://shoutrrr.nickfedor.com/services/push/bark/>

## URL フォーマット

<span class="bk">bark://[__`devicekey`__@]**`host`**⟨/path/]</span>

## URL フィールド

- **DeviceKey** - 各デバイスのキー（**必須**）  
  URL 部分: <code class="service-url">bark://:<strong>devicekey</strong>@host/path/</code>
- **Host** - サーバーのホスト名とポート（**必須**）  
  URL 部分: <code class="service-url">bark://:***@<strong>host</strong>/path/</code>
- **Path** - サーバーのパス  
  デフォルト: `/`  
  URL 部分: <code class="service-url">bark://:***@host/<strong>path</strong>/</code>

## クエリパラメータ

プロパティは URL クエリパラメータで指定できます: `?key=value&key=value` など。

- **Badge** - アプリアイコンの横に表示される数値  
  デフォルト: `0`

- **Category** - 予約項目、現在未使用  
  デフォルト: _空_

- **Copy** - コピーする値  
  デフォルト: _空_

- **Group** - 通知のグループ  
  デフォルト: _空_

- **Icon** - iOS 15 以降で利用可能なアイコンの URL  
  デフォルト: _空_

- **Scheme** - サーバープロトコル、http または https  
  デフォルト: `https`

- **Sound** - https://github.com/Finb/Bark/tree/master/Sounds からの値  
  デフォルト: _空_
