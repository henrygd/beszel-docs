# REST API

由于 Beszel 基于 PocketBase 构建，您可以使用 PocketBase [Web API](https://pocketbase.io/docs/api-records/) 和 [客户端 SDK](https://pocketbase.io/docs/client-side-sdks/) 来读取或更新 Beszel 自身之外的数据。

::: warning API 稳定性
目前，API 返回的数据结构和内容可能会在次要版本更新中发生变化。

我们会在发布说明中记录这些更改，并尽可能提前通知。
:::

## 身份验证

请求使用 Beszel 用户的令牌进行授权，令牌通过 `Authorization` 请求头发送。令牌拥有与其用户相同的访问权限，包括可以查看哪些系统以及该用户的[角色](user-accounts#用户角色)允许执行哪些操作。

### API 密钥

API 密钥允许脚本和集成在不登录的情况下使用 API。此功能需要 Hub 版本 0.22.0 或更高版本。

要创建密钥，请在 Hub 中前往 **设置 > API 密钥**，选择密钥的过期时间，然后点击 **创建 API 密钥**。请立即复制密钥，因为它不会再次显示。

在每个请求的 `Authorization` 请求头中发送密钥：

```bash
curl -H "Authorization: $BESZEL_API_KEY" http://localhost:8090/api/collections/systems/records
```

使用 JS SDK 时，将密钥保存到 auth store 中，而不是登录：

```ts
pb.authStore.save(process.env.BESZEL_API_KEY)
```

要吊销密钥，请在同一页面上点击 **吊销所有 API 密钥**。这会使您创建的所有 API 密钥失效，并使您在其他设备上退出登录。更改密码也有同样的效果。

API 密钥还可用于将 AI 助手连接到 [MCP 服务器](mcp)。

::: tip 使用专用用户
密钥拥有与创建它的用户相同的访问权限。对于集成，建议创建一个仅拥有所需权限的独立用户，例如[仅添加到特定系统](user-accounts#与多个用户共享系统)的只读用户，并以该用户身份登录后创建密钥。

如果启用了 [`SHARE_ALL_SYSTEMS`](environment-variables#share-all-systems)，则无论该用户被添加到哪些系统，都可以访问所有系统。只读角色仍会阻止其更改这些系统。
:::

在较旧的 Hub 版本中，请改为在 PocketBase 控制面板（`/_/`）中创建令牌。在 `users` 集合中打开该用户的记录，然后从记录菜单中选择 **Impersonate**。

## 基本示例

此示例使用 [PocketBase JS SDK](https://github.com/pocketbase/js-sdk) 从 `systems` 集合中读取数据。

```typescript
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// 作为普通用户进行身份验证
const userData = await pb.collection('users').authWithPassword('test@example.com', '123456')

// 列出并过滤系统记录
const systems = await pb.collection('systems').getList(1, 20, {
 filter: 'status = "up" && created > "2024-06-01 10:00:00"',
})

console.log(systems)
```

## 将用户添加到系统

此示例将特定用户添加到特定系统。

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// 我们将添加到系统的用户
const userEmails = ['user1@example.com', 'user2@example.com']
// 我们将向其添加用户的系统名称
const systemNames = ['localhost', 'kagemusha']

// 作为管理员进行身份验证
await pb.admins.authWithPassword(process.env.EMAIL, process.env.PASSWORD)

// 获取用户 ID
const userIds = await pb
 .collection('users')
 .getFullList({
  fields: 'id',
  filter: `email='${userEmails.join(`'||email='`)}'`,
 })
 .then((records) => records.map(({ id }) => id))

// 获取系统 ID 和当前用户
const systemsData = await pb.collection('systems').getFullList({
 fields: 'id,users',
 filter: `name='${systemNames.join(`'||name='`)}'`,
})

// 循环遍历系统并将用户添加到其中
for (const system of systemsData) {
 const updatedUsers = Array.from(new Set([...system.users, ...userIds]))
 await pb.collection('systems').update(system.id, { users: updatedUsers })
}
```

## 暂停和恢复系统

此示例按名称暂停和恢复对系统的监控，效果与 Web UI 中的 **暂停** 和 **恢复** 选项相同。

要暂停系统，请将其 `status` 设置为 `paused`。在恢复之前，Hub 会停止收集该系统的指标并停止检查其警报。要恢复，请将 `status` 设置为 `pending`。Hub 会重新连接到代理，并将状态更新为 `up` 或 `down`。

这需要一个有权访问该系统且不是只读角色的用户。

系统名称不要求唯一，此示例使用第一个匹配项。如果多个系统同名，请直接使用系统 ID。

::: code-group

```bash [curl]
HUB_URL="http://localhost:8090"
SYSTEM_NAME="example"

# 获取系统 ID
SYSTEM_ID=$(curl -s -G "$HUB_URL/api/collections/systems/records" \
  -H "Authorization: $BESZEL_API_KEY" \
  --data-urlencode "filter=name = '$SYSTEM_NAME'" \
  --data-urlencode "fields=id" | jq -r '.items[0].id // empty')
: "${SYSTEM_ID:?system not found}"

# 暂停监控
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "paused"}'

# 恢复监控
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "pending"}'
```

```ts [JS SDK]
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// 使用 API 密钥进行身份验证
pb.authStore.save(process.env.BESZEL_API_KEY)

// 获取系统 ID
const system = await pb
 .collection('systems')
 .getFirstListItem(pb.filter('name = {:name}', { name: 'example' }), { fields: 'id' })

// 暂停监控
await pb.collection('systems').update(system.id, { status: 'paused' })

// 恢复监控
await pb.collection('systems').update(system.id, { status: 'pending' })
```

:::

curl 示例使用 [jq](https://jqlang.org/) 从响应中读取系统 ID。
