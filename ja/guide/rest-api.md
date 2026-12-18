# REST API

Beszel は PocketBase 上に構築されているため、PocketBase の [ウェブ API](https://pocketbase.io/docs/api-records/) と [クライアントサイド SDK](https://pocketbase.io/docs/client-side-sdks/) を使用して、Beszel 外部のデータを読み書きできます。

::: warning API 安定性
現時点では、API が返すデータの構造や内容がマイナーリリースで変更される可能性があります。

リリースノートでこれらの変更を記録し、可能であれば事前に通知します。
:::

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
