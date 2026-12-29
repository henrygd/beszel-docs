# Podman のモニタリング

現在の状況では、どちらか一方の選択となります。Podman API または Docker API のいずれかを使用できますが、同時に両方は使用できません。両方が必要な場合はお知らせください。後で追加します。

## Podman API の開始と有効化

これは、Podman がインストールされた任意の Linux マシン上で通常ユーザーとして REST API サービスを実行します:

```bash
systemctl --user enable podman.socket
systemctl --user start podman.socket
```

エージェントを再起動して、Podman API に接続できるようにします。

### root 権限の Podman

Podman が root として実行される場合、システム全体のソケットを有効にします:

```bash
sudo systemctl enable --now podman.socket
```

ソケットは `/run/podman/podman.sock` にあります。エージェントは rootless ソケットのみを自動的に検出するため、rootful のものに `DOCKER_HOST` を設定してください:

```bash
DOCKER_HOST=unix:///run/podman/podman.sock
```

コンテナエージェントの場合、ソケットもマウントします:

```bash
podman run -d \
  --name beszel-agent \
  --network host \
  --restart unless-stopped \
  -v /run/podman/podman.sock:/run/podman/podman.sock:ro \
  -e DOCKER_HOST=unix:///run/podman/podman.sock \
  -e KEY="<public key>" \
  -e LISTEN=45876 \
  docker.io/henrygd/beszel-agent:latest
```

SELinux があるシステム（Fedora、RHEL など）で `permission denied` が表示される場合は、[SELinux](#selinux) を参照してください。

## 権限の付与

エージェントは Podman ソケットへの読み書きアクセスが必要です。これはさまざまな方法で実現できます:

- エージェントを Podman を実行する同じユーザーとして実行する
- プロキシソケットを作成する
- ソケットディレクトリの所有権と権限を変更する
- ACL を使用する

最初の 2 つの方法は以下の通りです:

:::: details 同じユーザーとして実行（コンテナまたはバイナリエージェント）

### コンテナ

Podman コンテナとして実行する場合、Podman ソケットを直接マウントします:

```bash
podman run -d \
  --name beszel-agent \
  --user 1000 \
  --network host \
  --restart unless-stopped \
  -v /run/user/1000/podman/podman.sock:/run/user/1000/podman/podman.sock:ro \
  -e KEY="<public key>" \
  -e LISTEN=45876 \
  docker.io/henrygd/beszel-agent:latest
```

::: tip 注記
1000 を実際のユーザー ID に置き換えてください。`id -u` で確認できます。
:::

### バイナリエージェント

バイナリエージェントとして実行する場合、Podman を実行する同じユーザーにユーザーを変更します。systemd の例では、Podman がユーザー `1000` で実行される場合、`/etc/systemd/system/beszel-agent.service` のサービスファイルでユーザーに `1000` を設定します:

```ini
[Service]
User=1000
```

エージェントを再起動して、Podman API に接続できるようにします。

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent.service
```

::::

:::: details プロキシソケットの作成（バイナリエージェント）

`beszel` ユーザーがアクセスできるプロキシソケットを作成します:

```bash
sudo groupadd podman-socket-proxy
sudo usermod -aG podman-socket-proxy beszel
echo "d /run/podman-socket-proxy 2750 $USER podman-socket-proxy -" | sudo tee /etc/tmpfiles.d/podman-socket-proxy.conf
sudo systemd-tmpfiles --create /etc/tmpfiles.d/podman-socket-proxy.conf
mkdir -p ~/.config/systemd/user
cat > ~/.config/systemd/user/podman-socket-proxy.service << 'EOF'
[Unit]
Description=Podman ソケットプロキシ for beszel
After=network.target podman.socket
Wants=podman.socket
Requires=podman.socket

[Service]
Type=simple
ExecStart=/usr/bin/socat UNIX-LISTEN:/run/podman-socket-proxy/podman.sock,fork,mode=0660 UNIX-CONNECT:%t/podman/podman.sock
Restart=always
RestartSec=5

[Install]
WantedBy=default.target
EOF
sudo loginctl enable-linger $USER
systemctl --user daemon-reload
systemctl --user enable --now podman-socket-proxy.service
```

エージェントのサービスファイル `/etc/systemd/system/beszel-agent.service` に `DOCKER_HOST` 環境変数を追加します:

```ini
[Service]
Environment="DOCKER_HOST=unix:///run/podman-socket-proxy/podman.sock"  # [!code ++]
```

エージェントを再起動して、Podman API に接続できるようにします。

```bash
sudo systemctl daemon-reload
sudo systemctl restart beszel-agent.service
```

::::

## SELinux

システムで SELinux が強制（Fedora、RHEL、CentOS、Rocky Linux）されている場合、ファイルのパーミッションが正しくても、コンテナ化されたエージェントが Podman ソケットへの接続をブロックされることがあります。エージェントのログ:

```
Containers err="Get \"http://localhost/containers/json\": dial unix /run/podman/podman.sock: connect: permission denied"
```

SELinux が原因であることは、監査ログを確認することで確認できます。

```bash
sudo ausearch -m avc -ts recent | grep podman
```

拒否は `denied { connectto } ... scontext=...:container_t:s0 tcontext=...:container_runtime_t:s0` のように見えます。エージェントは `container_t` として実行され、コンテナランタイムが所有するソケットへの接続は許可されていません。

修正するには、エージェントコンテナを `container_runtime_t` SELinux タイプで実行します。

::: code-group

```yaml [docker-compose.yml]
services:
  beszel-agent:
    image: henrygd/beszel-agent
    container_name: beszel-agent
    restart: unless-stopped
    network_mode: host
    security_opt:
      - label=type:container_runtime_t # [!code ++]
    volumes:
      - ./beszel_agent_data:/var/lib/beszel-agent:Z
      - /run/podman/podman.sock:/run/podman/podman.sock:ro
    environment:
      DOCKER_HOST: unix:///run/podman/podman.sock
```

```bash [podman run]
podman run -d \
  --name beszel-agent \
  --network host \
  --restart unless-stopped \
  --security-opt label=type:container_runtime_t \
  -v ./beszel_agent_data:/var/lib/beszel-agent:Z \
  -v /run/podman/podman.sock:/run/podman/podman.sock:ro \
  -e DOCKER_HOST=unix:///run/podman/podman.sock \
  -e KEY="<public key>" \
  docker.io/henrygd/beszel-agent:latest
```

:::

::: warning ソケットマウントに `:Z` を追加しない
`:Z` はホストパスの再ラベル付けを行い、Podman ソケットには不要です。`:Z` は `beszel_agent_data` のようなデータボリュームにのみ使用してください。

:::

::: tip 注記
`container_runtime_t` はコンテナにコンテナランタイムと同じ SELinux タイプを付与し、通常のコンテナよりも多くのアクセス権を持ちます。懸念がある場合は、ソケットへの `connectto` のみを許可するカスタム SELinux ポリシーモジュールを作成するか、エージェントをバイナリとして実行してください。
:::
