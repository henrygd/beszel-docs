# ハートビート監視

Beszel は外部監視エンドポイント（例：BetterStack、Uptime Kuma、Healthchecks.io）へ定期的な外部ピングを送信できます。これにより、Beszel インスタンスおよびそれが追跡するシステムの健康状態を、ハブをインターネットに公開することなく監視できます。

## 設定

ハートビート機能は環境変数で設定されます：

| 変数 | 説明 | デフォルト |
| :--- | :--- | :--- |
| `HEARTBEAT_URL` | ピング先の外部 URL。空の場合は機能が無効になります。 | (空) |
| `HEARTBEAT_INTERVAL` | ピング間隔（秒）。 | `60` |
| `HEARTBEAT_METHOD` | 使用する HTTP メソッド（`GET`、`POST`、`HEAD`）。 | `POST` |

## POST ペイロード例

`POST`（デフォルト）を使用する場合、Beszel はシステムの状態やトリガーされたアラートに関する詳細ステータス情報を JSON ペイロードで送信します。

### 例ペイロード

```json
{
  "status": "error",
  "timestamp": "2026-02-20T14:30:00Z",
  "msg": "1 system(s) down: Production-DB",
  "systems": {
    "total": 5,
    "up": 3,
    "down": 1,
    "paused": 1,
    "pending": 0
  },
  "down_systems": [
    {
      "id": "abc123def456",
      "name": "Production DB",
      "host": "db.example.com"
    }
  ],
  "triggered_alerts": [
    {
      "system_id": "xyz789ghi012",
      "system_name": "Web Server 01",
      "alert_name": "CPU",
      "threshold": 80
    }
  ],
  "beszel_version": "0.18.4"
}
```
