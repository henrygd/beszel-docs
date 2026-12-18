# 高度なデプロイ

コミュニティ例と様々なデプロイ方法のテンプレート。

## Ansible

`community.beszel` Ansible Collection の使用を推奨します。

- [GitHub repository](https://github.com/ansible-collections/community.beszel)
- [Ansible Galaxy](https://galaxy.ansible.com/ui/repo/published/community/beszel/)
- [Agent role documentation](https://galaxy.ansible.com/ui/repo/published/community/beszel/content/role/agent/)
- [Hub role documentation](https://galaxy.ansible.com/ui/repo/published/community/beszel/content/role/hub/)
- [Module documentation](https://galaxy.ansible.com/ui/repo/published/community/beszel/content/module/system/)

[dbrennand](https://github.com/dbrennand) とこのコレクションの保守に貢献したすべての方に感謝します。

他の有用な例は GitHub の [このディスカッション](https://github.com/henrygd/beszel/discussions/1094) をご覧ください。

## Docker Swarm

Beszel エージェントは `global` モードで実行し、各ノードで一度実行すべきです。

```yaml
services:
  beszel-agent:
    image: henrygd/beszel-agent:0.19.0 # Replace with the latest version
    deploy:
      mode: global
    environment:
      BESZEL_AGENT_HUB_URL: http://beszel-hub:8090
      BESZEL_AGENT_KEY_FILE: /run/secrets/hub-key
      BESZEL_AGENT_TOKEN_FILE: /run/secrets/hub-token
    networks:
      - beszel-hub
    secrets:
      - hub-key
      - hub-token
    volumes:
      - type: bind
        source: /var/run/docker.sock
        target: /var/run/docker.sock
        read_only: true

networks:
  beszel-hub:
    internal: true

secrets:
  hub-key:
    name: beszel-hub-key-1
    external: true
  hub-token:
    name: beszel-hub-token-1
    external: true
```

この例では、Hub は `beszel-hub` という名前のサービスと同じクラスターで実行されます。共通の `beszel-hub` ネットワークにより、Hub とエージェントは相互に通信できます。外部トラフィックは許可されません。Hub が外部にある場合は、`BESZEL_AGENT_HUB_URL` を適切に更新し、内部の `beszel-hub` ネットワークを削除してください。

## HashiCorp Nomad

::: tip 0.12.0 の更新
このガイドはユニバーサルトークンとエージェント主導の WebSocket 接続の導入前に作成されました。

クラスター環境でエージェントをデプロイするのは以前より簡単になっているはずです。フィードバックや更新例は [GitHub Discussions](https://github.com/henrygd/beszel/discussions) ページで共有してください。
:::

例としての Nomad 設定は以下の記事で確認できます。[blinkinglight](https://github.com/blinkinglight):

https://dev.to/blinkinglight/tailscale-and-beszel-on-hashicorp-nomad-1jmo

## Kubernetes

::: tip 0.12.0 の更新
このガイドはユニバーサルトークンとエージェント主導の WebSocket 接続の導入前に作成されました。

クラスター環境でエージェントをデプロイするのは以前より簡単になっているはずです。フィードバックや更新例は [GitHub Discussions](https://github.com/henrygd/beszel/discussions) ページで共有してください。
:::

::: info 出典ディスカッション

以下は [nodesocket](https://github.com/nodesocket) が GitHub の [this discussion](https://github.com/henrygd/beszel/discussions/431) で共有したものです。

:::

#### ハブ

標準的な Kubernetes [Deployment](https://kubernetes.io/docs/concepts/workloads/controllers/deployment/) を使用し、loadBalancer サービスまたは ingress で公開してください。ハブに特に特別な設定は不要です。

#### エージェント

Kubernetes [DaemonSet](https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/)（_各ノードにポッドを自動的に1つだけデプロイする_）を使用し、`tolerations` を追加してマスター/コントロールプレーンノードへのデプロイを許可してください。最後に `hostNetwork` や `ports` などの追加ネットワーク属性が必要です。

##### 例エージェント DaemonSet YAML

```yaml
apiVersion: apps/v1
kind: DaemonSet
metadata:
  name: beszel-agent
  namespace: default
spec:
  selector:
    matchLabels:
      app: beszel-agent
  template:
    metadata:
      labels:
        app: beszel-agent
    spec:
      hostNetwork: true
      containers:
        - env:
            - name: LISTEN
              value: "45876"
            - name: KEY
              value: "YOUR-KEY-HERE"
          image: henrygd/beszel-agent:latest
          imagePullPolicy: Always
          name: beszel-agent
          ports:
            - containerPort: 45876
              hostPort: 45876
      restartPolicy: Always
      tolerations:
        - effect: NoSchedule
          key: node-role.kubernetes.io/master
          operator: Exists
        - effect: NoSchedule
          key: node-role.kubernetes.io/control-plane
          operator: Exists
  updateStrategy:
    rollingUpdate:
      maxSurge: 0
      maxUnavailable: 100%
    type: RollingUpdate
```

##### WebSocket タイムアウトに関する注記

Beszel Hub アドレス（`HUB_URL`）を Ingess Controller（NGINX など）で提供するエージェントで使用する場合、プロキシの読み取り/送信タイムアウトを延長してください。そうしないと接続が定期的に切断され、ノードがオフラインと報告されます。

Kubernetes NGINX Ingress Controller には `proxy-read-timeout` と `proxy-send-timeout` アノテーションを追加してください。

```yaml
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  annotations:
    nginx.ingress.kubernetes.io/proxy-read-timeout: "3600"
    nginx.ingress.kubernetes.io/proxy-send-timeout: "3600"
```

#### Beszel へのシステム追加

`hostNetwork: true` を使用しているため、システム追加時は Kubernetes ノードの IP アドレスを使用します。**注意: これは内部 Kubernetes IP ではなく、ノード自体の物理 IP です。**各 Kubernetes ノードは単一のエージェントポッドのみを実行するため、これで機能します。
