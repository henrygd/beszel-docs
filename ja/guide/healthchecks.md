# ヘルスチェック

Beszel とエージェントの両方には `health` コマンドがあり、Docker のヘルスチェックに使用できます。

それらは CPU オーバーヘッドを少し増やすため、60秒以上の間隔を使用することを推奨します。

## エージェント例

エージェントのヘルスチェックは、エージェントが正常に実行されているかを確認します。必ずしもハブに接続しているかは確認しません。

```yaml
services:
  beszel-agent:
    healthcheck:
      test: ['CMD', '/agent', 'health']
      interval: 120s
```

## ハブ例

ハブのヘルスチェックは、`/api/health` エンドポイントが 200 ステータスコードを返すかをテストします。

```yaml
services:
  beszel-hub:
    healthcheck:
      # URL はコンテナ相対で、ホストではありません
      test: ['CMD', '/beszel', 'health', '--url', 'http://localhost:8090']
      start_period: 5s # コンテナ起動後 5 秒チェック
      interval: 120s # その後 120 秒ごとにチェック
```
