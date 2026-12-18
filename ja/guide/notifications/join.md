# 結合

<https://shoutrrr.nickfedor.com/services/push/join/join/>

## URL フォーマット

<span class="bk">join://shoutrrr:***@join/?devices=**`device1`**[,**`device2`**, ...][&icon=__`icon`__][&title=__`title`__]</span>

## URL フィールド

- **APIKey** (**必須**)  
  URL 部分: <code class="service-url">join://:<strong>apikey</strong>/</code>

## クエリパラメータ

プロパティは URL クエリパラメータで供給できます: `?key=value&key=value` など。

- **Devices** - デバイス ID のカンマ区切りリスト (**必須**)

- **Icon** - アイコン URL  
  デフォルト: _空_

## 手順

1.  [Join Webapp](https://joinjoaomgcd.appspot.com/) にアクセスする
2.  デバイスを選択する
3.  **Join API** をクリックする
4.  上部に `deviceId` が表示されます
5.  **API Key** の横の **Show** をクリックしてキーを確認する
6.  Shoutrrr の URL は次のようになります:  
    `join://shoutrrr:***@join/?devices=`**`deviceId`**

複数の `deviceId` は `,` で結合できます（手順 2-4 を繰り返す）。
