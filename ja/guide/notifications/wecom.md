# WeCom

WeChat Work（Enterprise WeChat）へウェブフックボットを使用して通知を送信します。

<https://shoutrrr.nickfedor.com/services/chat/wecom/>

## URL フォーマット

<span class="bk">wecom://**`key`**</span>

## オプションのクエリパラメータ

- **`mentioned_list`** - メンションするユーザー（カンマ区切り）

- **`mentioned_mobile_list`** - メンションする携帯番号（カンマ区切り）

### 例 URL

<span class="bk">wecom://**`693axxx6-7aoc-4bc4-97a0-0ec2sifa5aaa`**?**`mentioned_list`**=**`@all`**</span>

## WeChat Work でウェブフックボットを作成する

公式ドキュメント: [Webhook Bot Guide](https://developer.work.weixin.qq.com/document/path/99110)

1. **グループボットの作成**:
   a. PCまたはWebでWeChat Workを開く。
   b. 通知を受け取る対象グループを探す。
   c. グループを右クリックし「Add Group Bot」を選択する。
   d. ダイアログで「Create a Bot」をクリックする。
   e. カスタムボット名を入力し「Add」をクリックする。
   f. ウェブフック URL が取得される。

2. **ウェブフックキーの取得**:

   - ウェブフック URL は次のようになります: `https://qyapi.weixin.qq.com/cgi-bin/webhook/send?key=XXXXXXXXXXXXXXXXXX`
   - `key` は URL の `?key=` の後にある値です。

3. **Shoutrrr の設定**:
   - キーを Shoutrrr の URL に使用する: `wecom://YOUR_WEBHOOK_KEY`
