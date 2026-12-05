# OpsGenie の操作

<https://shoutrrr.nickfedor.com/services/incident/opsgenie/>

## URL 形式

<span class="bk">opsgenie://[__`host`__:__`port`__/]**`apikey`**</span>

## URL フィールド

- **Host** - OpsGenie API のホストです。EU インスタンスの場合は `api.eu.opsgenie.com` を使用してください  
  デフォルト: `api.opsgenie.com`  
  URL 部分: <code>opsgenie://<strong>host</strong>:port/apikey</code>

- **Port** - OpsGenie API のポートです。  
  デフォルト: `443`  
  URL 部分: <code>opsgenie://host:<strong>port</strong>/apikey</code>

- **APIKey** - OpsGenie API キー (必須)  
  URL 部分: <code>opsgenie://host:port/<strong>apikey</strong></code>

## クエリ パラメータ

URL クエリ パラメータで以下を指定できます: `?key=value&key=value` など。

- **Actions** - アラートに含めるカスタムアクション  
  デフォルト: 空

- **Alias** - アラートのクライアント定義識別子  
  デフォルト: 空

- **Description** - アラートの説明フィールド  
  デフォルト: 空

- **Entity** - アラートの Entity フィールド。通常はソースフィールドのドメインを指定します  
  デフォルト: 空

- **Note** - アラート作成時に追加される補足メモ  
  デフォルト: 空

- **Priority** - アラートの優先度レベル。可能な値は P1, P2, P3, P4, P5  
  デフォルト: 空

- **Responders** - 通知先のチーム、ユーザー、エスカレーション、スケジュール  
  デフォルト: 空

- **Source** - アラートの Source フィールド  
  デフォルト: 空

- **Tags** - アラートのタグ  
  デフォルト: 空

- **User** - リクエスト所有者の表示名  
  デフォルト: 空

- **VisibleTo** - 通知せずにアラートを表示させるチームとユーザー  
  デフォルト: 空

## OpsGenie の REST API エンドポイント作成手順

1. メニューの `Settings => Integration List` をクリックして Integration List ページを開きます

<a href="/image/opsgenie/1.png" target="_blank">
   <img src="/image/opsgenie/1.png" alt="スクリーンショット 1: Integration List ページを開く" />
</a>

2. `API => Add` をクリックします

3. `Create and Update Access` と `Enabled` にチェックを入れ、`Save Integration` をクリックします

<a href="/image/opsgenie/2.png" target="_blank">
   <img src="/image/opsgenie/2.png" alt="スクリーンショット 2: API => Add をクリック" />
</a>

4. `API Key` をコピーします

5. サービス URL をフォーマットします  
ホストはインスタンスの場所に応じて `api.opsgenie.com` または `api.eu.opsgenie.com` のいずれかです。詳細は [OpsGenie ドキュメント](https://docs.opsgenie.com/docs/alert-api) を参照してください

<pre class="bk">
opsgenie://api.opsgenie.com/eb243592-faa2-4ba2-a551q-1afdf565c889
                            └───────────────────────────────────┘
                                           token
</pre>

<!-- ## コードブロック経由でのパラメータ渡し

必要に応じて `send` 関数にパラメータを渡すことができます。  
以下の例は現在サポートされているすべてのパラメータを含んでいます。

```go
service.Send("An example alert message", &types.Params{
    "alias":       "Life is too short for no alias",
    "description": "Every alert needs a description",
    "responders":  `[{"id":"4513b7ea-3b91-438f-b7e4-e3e54af9147c","type":"team"},{"name":"NOC","type":"team"}]`,
    "visibleTo":   `[{"id":"4513b7ea-3b91-438f-b7e4-e3e54af9147c","type":"team"}]`,
    "actions":     "An action",
    "tags":        "tag1 tag2",
    "details":     `{"key1": "value1", "key2": "value2"}`,
    "entity":      "An example entity",
    "source":      "The source",
    "priority":    "P1",
    "user":        "Dracula",
    "note":        "Here is a note",
})
``` -->

## 例

<pre class="bk">
opsgenie://api.opsgenie.com/eb243592-faa2-4ba2-a551q-1afdf565c889?alias=Life+is+too+short+for+no+alias&description=Every+alert+needs+a+description&actions=An+action&tags=["tag1","tag2"]&entity=An+example+entity&source=The+source&priority=P1&user=Dracula&note=Here+is+a+note
</pre>
