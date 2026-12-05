# Lark

<https://shoutrrr.nickfedor.com/services/chat/lark/>

## URL フォーマット

<span class="bk">lark://**`ホスト`**/**`トークン`**?secret=**`シークレット`**</span>

## URL フィールド

- `ホスト`: ボット API ホスト（`open.larksuite.com` for Lark、`open.feishu.cn` for Feishu）。
- `トークン`: ボット Webhook トークン（必須）。
- `シークレット`: 署名付きリクエスト用のオプションボットシークレット。

## 例 URL

<span class="bk">lark://open.larksuite.com/abc123?secret=xyz789</span>

## カスタムボットを Lark に作成する

公式ドキュメント: [カスタムボットガイド](https://open.larksuite.com/document/client-docs/bot-v3/add-custom-bot)

1. **カスタムボットをグループに招待する**:  
   a. 対象グループを開き、右上の `More` をクリックし、`Settings` を選択。  
   b. `Settings` パネルで `Group Bot` をクリック。  
   c. `Group Bot` の下 `Add a Bot` をクリック。  
   d. `Add Bot` ダイアログで `Custom Bot` を選択し、ボットの名前と説明を入力して `Add` をクリック。  
   e. Webhook アドレスをコピーし、`Finish` をクリック。

2. **ホストとトークンを取得する**:

   - **Lark**: `host = open.larksuite.com` を使用。
   - **Feishu**: `host = open.feishu.cn` を使用。
   - `トークン` は Webhook URL の最後のセグメントです。  
     例えば、`https://open.larksuite.com/open-apis/bot/v2/hook/xxxxxxxxxxxxxxxxx` の場合、トークンは `xxxxxxxxxxxxxxxxx` です。

3. **シークレット（オプション）を取得する**:  
   a. グループ設定でボット一覧を開き、カスタムボットを選択して設定にアクセス。  
   b. `Security Settings` で `Signature Verification` を有効にする。  
   c. `Copy` をクリックしてシークレットを保存。  
   d. `Save` をクリックして変更を適用。
