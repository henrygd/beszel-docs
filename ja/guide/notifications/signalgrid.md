# Signalgrid

<https://signalgrid.co/>

<https://shoutrrr.nickfedor.com/services/push/signalgrid/>

## URL形式

<span class="bk">signalgrid://**`clientKey`**@**`channel`**</span>

## URLフィールド

- **ClientKey** - Signalgrid client key (**必須**)<br>
  URL部分: <code class="service-url">signalgrid://<strong>clientKey</strong>@channel</code>

- **Channel** - Signalgrid channel token (**必須**)<br>
  URL部分: <code class="service-url">signalgrid://clientKey@<strong>channel</strong></code>

## クエリパラメータ

プロパティはURLクエリパラメータで指定できます: `?key=value&key=value` など。

- **Title**<br>
  デフォルト: 空

- **Type**<br>
  デフォルト: `INFO`<br>
  オプション: `CRIT`, `WARN`, `INFO`, `SUCCESS`

- **Critical**<br>
  デフォルト: ❌ `No`

## 例

::: tip 一般的な使用法
<span class="bk">signalgrid://**`clientKey`**@**`channel`**</span>
:::

::: tip 重要な通知
<span class="bk">signalgrid://**`clientKey`**@**`channel`**?type=CRIT&critical=true</span>
:::
