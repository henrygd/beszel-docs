# REST API

Because Beszel is built on PocketBase, you can use the PocketBase [web APIs](https://pocketbase.io/docs/api-records/) and [client-side SDKs](https://pocketbase.io/docs/client-side-sdks/) to read or update data from outside Beszel itself.

::: warning API Stability
For the time being, the structure and content of data returned by the API may change in minor releases.

We will document these changes in the release notes and provide advanced notice when possible.
:::

## Authentication

Requests are authorized with a token for a Beszel user, sent in the `Authorization` header. A token has the same access as its user, including which systems it can see and what the user's [role](user-accounts#user-roles) allows.

### API keys

API keys let scripts and integrations use the API without logging in. They are available in hub version 0.22.0 and later.

To create a key, go to **Settings > API Keys** in the hub, choose when the key expires, and click **Create API key**. Copy the key right away, because it won't be shown again.

Send the key in the `Authorization` header of each request:

```bash
curl -H "Authorization: $BESZEL_API_KEY" http://localhost:8090/api/collections/systems/records
```

With the JS SDK, save the key to the auth store instead of logging in:

```ts
pb.authStore.save(process.env.BESZEL_API_KEY)
```

To revoke your keys, click **Revoke all API keys** on the same page. This invalidates every API key you have created and signs you out of other devices. Changing your password has the same effect.

API keys are also used to connect AI assistants to the [MCP server](mcp).

::: tip Use a dedicated user
A key has the same access as the user who created it. For integrations, consider creating a separate user with only the access it needs, such as a read-only user that is [added only to specific systems](user-accounts#sharing-systems-with-multiple-users), and create the key while logged in as that user.

If [`SHARE_ALL_SYSTEMS`](environment-variables#share-all-systems) is enabled, the user can access every system regardless of which ones it is added to. The read-only role still prevents it from changing them.
:::

On older hub versions, create a token in the PocketBase dashboard (`/_/`) instead. Open the user's record in the `users` collection and choose **Impersonate** from the record's menu.

## Basic example

This example uses the [PocketBase JS SDK](https://github.com/pocketbase/js-sdk) to read data from the `systems` collection.

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// authenticate as regular user
const userData = await pb.collection('users').authWithPassword('test@example.com', '123456')

// list and filter system records
const systems = await pb.collection('systems').getList(1, 20, {
 filter: 'status = "up" && created > "2024-06-01 10:00:00"',
})

console.log(systems)
```

## Adding users to systems

This example adds specific users to specific systems.

```ts
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// users we will add to systems
const userEmails = ['user1@example.com', 'user2@example.com']
// system names we will add users to
const systemNames = ['localhost', 'kagemusha']

// authenticate as admin
await pb.admins.authWithPassword(process.env.EMAIL, process.env.PASSWORD)

// get user ids
const userIds = await pb
 .collection('users')
 .getFullList({
  fields: 'id',
  filter: `email='${userEmails.join(`'||email='`)}'`,
 })
 .then((records) => records.map(({ id }) => id))

// get id and current users for systems
const systemsData = await pb.collection('systems').getFullList({
 fields: 'id,users',
 filter: `name='${systemNames.join(`'||name='`)}'`,
})

// loop through systems and add users to them
for (const system of systemsData) {
 const updatedUsers = Array.from(new Set([...system.users, ...userIds]))
 await pb.collection('systems').update(system.id, { users: updatedUsers })
}
```

## Pausing and resuming systems

This example pauses and resumes monitoring of a system by name, the same as the **Pause** and **Resume** options in the web UI.

To pause a system, set its `status` to `paused`. The hub stops collecting metrics and checking alerts for the system until it is resumed. To resume, set `status` to `pending`. The hub reconnects to the agent and updates the status to `up` or `down`.

This requires a user that has access to the system and doesn't have the read-only role.

System names aren't required to be unique, and the example uses the first match. If several systems share a name, use the system ID directly.

::: code-group

```bash [curl]
HUB_URL="http://localhost:8090"
SYSTEM_NAME="example"

# get the system ID
SYSTEM_ID=$(curl -s -G "$HUB_URL/api/collections/systems/records" \
  -H "Authorization: $BESZEL_API_KEY" \
  --data-urlencode "filter=name = '$SYSTEM_NAME'" \
  --data-urlencode "fields=id" | jq -r '.items[0].id // empty')
: "${SYSTEM_ID:?system not found}"

# pause monitoring
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "paused"}'

# resume monitoring
curl -X PATCH "$HUB_URL/api/collections/systems/records/$SYSTEM_ID" \
  -H "Authorization: $BESZEL_API_KEY" \
  -H "Content-Type: application/json" \
  -d '{"status": "pending"}'
```

```ts [JS SDK]
import PocketBase from 'pocketbase'

const pb = new PocketBase('http://localhost:8090')

// authenticate with an API key
pb.authStore.save(process.env.BESZEL_API_KEY)

// get the system ID
const system = await pb
 .collection('systems')
 .getFirstListItem(pb.filter('name = {:name}', { name: 'example' }), { fields: 'id' })

// pause monitoring
await pb.collection('systems').update(system.id, { status: 'paused' })

// resume monitoring
await pb.collection('systems').update(system.id, { status: 'pending' })
```

:::

The curl example uses [jq](https://jqlang.org/) to read the system ID from the response.
