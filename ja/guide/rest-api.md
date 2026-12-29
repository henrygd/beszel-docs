# REST API

Beszel は PocketBase 上に構築されているため、PocketBase の [ウェブ API](https://pocketbase.io/docs/api-records/) と [クライアントサイド SDK](https://pocketbase.io/docs/client-side-sdks/) を使用して、Beszel 外部のデータを読み書きできます。

::: warning API 安定性
現時点では、API が返すデータの構造や内容がマイナーリリースで変更される可能性があります。

リリースノートでこれらの変更を記録し、可能であれば事前に通知します。
:::

## 認証

リクエストは、`Authorization` ヘッダーで送信する Beszel ユーザーのトークンによって認可されます。トークンはそのユーザーと同じアクセス権を持ち、表示できるシステムや、ユーザーの[ロール](user-accounts#user-roles)で許可される操作も同じです。

### API キー

API キーを使用すると、スクリプトや外部連携からログインせずに API を利用できます。ハブのバージョン 0.22.0 以降で利用できます。

キーを作成するには、ハブの **設定 > APIキー** を開き、キーの有効期限を選択して **APIキーを作成** をクリックします。キーは再表示されないため、すぐにコピーしてください。

各リクエストの `Authorization` ヘッダーでキーを送信します。

```bash
curl -H "Authorization: $BESZEL_API_KEY" http://localhost:8090/api/collections/systems/records
```

JS SDK では、ログインする代わりにキーを auth store に保存します。

```ts
pb.authStore.save(process.env.BESZEL_API_KEY)
```

キーを取り消すには、同じページで **すべてのAPIキーを取り消す** をクリックします。作成したすべての API キーが無効になり、他のデバイスからサインアウトされます。パスワードを変更した場合も同じです。

API キーは、AI アシスタントを [MCP サーバー](mcp)に接続する際にも使用します。

::: tip 専用ユーザーを使用する
キーは、作成したユーザーと同じアクセス権を持ちます。外部連携には、[特定のシステムにのみ追加した](user-accounts#sharing-systems-with-multiple-users)読み取り専用ユーザーなど、必要なアクセス権だけを持つ専用ユーザーを作成し、そのユーザーでログインしてキーを作成することを検討してください。

[`SHARE_ALL_SYSTEMS`](environment-variables#share-all-systems) が有効な場合、ユーザーはどのシステムに追加されているかに関係なく、すべてのシステムにアクセスできます。その場合でも、読み取り専用ロールのユーザーはシステムを変更できません。
:::

古いバージョンのハブでは、代わりに PocketBase ダッシュボード（`/_/`）でトークンを作成します。`users` コレクションで対象ユーザーのレコードを開き、レコードのメニューから **Impersonate** を選択してください。

## 基本的な例

この例は PocketBase JS SDK を使用して `systems` コレクションのデータを取得する例です。

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// regular user として認証
const userData = await pb.collection('users').authWithPassword('test@example.com', '123456')

// system レコードの一覧取得とフィルタリング
const systems = await pb.collection('systems').getList(1, 20, {
 filter: 'status = "up" && created > "2024-06-01 10:00:00"',
})

console.log(systems)
```

## システムへのユーザー追加

この例は特定のユーザーを特定のシステムに追加する例です。

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// systems に追加するユーザー
const userEmails = ['user1@example.com', 'user2@example.com']
// users を追加する system 名
const systemNames = ['localhost', 'kagemusha']

// admin として認証
await pb.admins.authWithPassword(process.env.EMAIL, process.env.PASSWORD)

// user の ID を取得
const userIds = await pb
 .collection('users')
 .getFullList({
  fields: 'id',
  filter: `email='${userEmails.join(`'||email='`)}'`,
 })
 .then((records) => records.map(({ id }) => id))

// systems の ID と現在の users を取得
const systemsData = await pb.collection('systems').getFullList({
 fields: 'id,users',
 filter: `name='${systemNames.join(`'||name='`)}'`,
})

// systems に users を追加
for (const system of systemsData) {
 const updatedUsers = Array.from(new Set([...system.users, ...userIds]))
 await pb.collection('systems').update(system.id, { users: updatedUsers })
}
```

## システムの一時停止と再開

この例では、システム名を指定して監視を一時停止および再開します。ウェブ UI の **一時停止** と **再開** と同じ動作です。

システムを一時停止するには、`status` を `paused` に設定します。再開するまで、ハブはそのシステムのメトリクス収集とアラートの確認を停止します。再開するには、`status` を `pending` に設定します。ハブがエージェントに再接続し、ステータスを `up` または `down` に更新します。

この操作には、システムへのアクセス権があり、読み取り専用ロールではないユーザーが必要です。

システム名は一意とは限らず、この例では最初に一致したシステムを使用します。同じ名前のシステムが複数ある場合は、システム ID を直接指定してください。

::: code-group

```bash [curl]
HUB_URL="http://localhost:8090"
SYSTEM_NAME="example"

# システム ID を取得
SYSTEM_ID=$(curl -s -G "$HUB_URL/api/collections/systems/records" \
  -H "Authorization: $BESZEL_API_KEY" \
  --data-urlencode "filter=name = '$SYSTEM_NAME'" \
  --data-urlencode "fields=id" | jq -r '.items[0].id // empty')
: "${SYSTEM_ID:?system not found}"

# 監視を一時停止
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "paused"}'

# 監視を再開
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "pending"}'
```

```ts [JS SDK]
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// API キーで認証
pb.authStore.save(process.env.BESZEL_API_KEY)

// システム ID を取得
const system = await pb
 .collection('systems')
 .getFirstListItem(pb.filter('name = {:name}', { name: 'example' }), { fields: 'id' })

// 監視を一時停止
await pb.collection('systems').update(system.id, { status: 'paused' })

// 監視を再開
await pb.collection('systems').update(system.id, { status: 'pending' })
```

:::

curl の例では、[jq](https://jqlang.org/) を使用してレスポンスからシステム ID を取得しています。
