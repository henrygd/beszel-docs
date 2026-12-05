# Pushover

<https://shoutrrr.nickfedor.com/services/push/pushover/>

## URL 形式

<span class="bk">pushover://shoutrrr:***@**`userKey`**/?devices=**`device1`**[,__`device2`__, ...]</span>

## URL フィールド

- **Token** - API Token/Key (必須)<br>
  URL 部分: <code>pushover://:<strong>token</strong>@user/</code>

- **User** - User Key (必須)<br>
  URL 部分: <code>pushover://:token@<strong>user</strong>/</code>

## クエリパラメータ

プロパティは URL クエリパラメータで指定できます: `?key=value&key=value` など。

- **Devices**<br>
  デフォルト: 空

- **Priority**<br>
  デフォルト: 0

- **Title**<br>
  デフォルト: 空

## Pushover からキーを取得する

[Pushover ダッシュボード](https://pushover.net/) で右上に **`userKey`** を確認できます。

<a href="/image/pushover/po-1.png" target="_blank">
   <img src="/image/pushover/po-1.png" alt="スクリーンショット 1: Pushover ダッシュボード" />
</a>

デバイス一覧の **Name** 列がデバイスの参照名（**`device1`** など）として使用されます。

<a href="/image/pushover/po-4.png" target="_blank">
   <img src="/image/pushover/po-4.png" alt="スクリーンショット 4: Pushover ダッシュボード" />
</a>

同ページ下部にアプリケーションへのリンクがあり、そこで **`apiToken`** を確認できます。

<a href="/image/pushover/po-2.png" target="_blank">
   <img src="/image/pushover/po-2.png" alt="スクリーンショット 2: Pushover ダッシュボード" />
</a>

**`apiToken`** はアプリケーションページ上部に表示されます。

<a href="/image/pushover/po-3.png" target="_blank">
   <img src="/image/pushover/po-3.png" alt="スクリーンショット 3: Pushover ダッシュボード" />
</a>

## 任意パラメータ

URL で **`priority`** パラメータを任意で指定できます。

<span class="bk">pushover://shoutrrr:***@**`userKey`**/?devices=**`device`**&**`priority`**=1</span>

::: tip 重要
優先値は -1 から 1 の間で指定してください。2 は追加パラメータが必要で未対応です。
:::

詳細は [Pushover API ドキュメント](https://pushover.net/api#messages) を参照してください。
