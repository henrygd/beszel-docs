:::: details クリックして完全な `docker-compose.yml` 設定を表示する（ローカルエージェント）

::: tip IMPORTANT
この設定はそのまま動作するはずですが、ウェブ UI でシステムを追加する際は以下の手順に従ってください:

1. `KEY` と `TOKEN` 環境変数を公開キーとトークンに更新し、エージェントを再起動する:

```
docker compose up -d
```

2. ウェブ UI の **Host / IP** に Unix ソケットパスを使用する:

```
/beszel_socket/beszel.sock
```

:::

::: code-group

```yaml [docker-compose.yml]
services:
  beszel:
    image: henrygd/beszel:latest
    container_name: beszel
    restart: unless-stopped
    environment:
      APP_URL: http://localhost:8090
    ports:
      - 8090:8090
    volumes:
      - ./beszel_data:/beszel_data
      - ./beszel_socket:/beszel_socket
    # healthcheck:
    #   test: ['CMD', '/beszel', 'health', '--url', 'http://localhost:8090']
    #   interval: 120s
    #   start_period: 10s
    #   timeout: 5s

  beszel-agent:
    image: henrygd/beszel-agent:latest
    container_name: beszel-agent
    restart: unless-stopped
    network_mode: host
    volumes:
      - ./beszel_agent_data:/var/lib/beszel-agent
      - ./beszel_socket:/beszel_socket
      - /var/run/docker.sock:/var/run/docker.sock:ro
    environment:
      LISTEN: /beszel_socket/beszel.sock
      HUB_URL: http://localhost:8090
      TOKEN: <token>
      KEY: "<key>"
    # healthcheck:
    #   test: ['CMD', '/agent', 'health']
    #   interval: 120s
    #   timeout: 5s
```

::::

:::: details クリックして `docker compose` 実行手順を表示する

::: tip NOTE
別の方法でコンテナを設定することをご希望の場合は、自由に設定してください。
:::

1. [Docker](https://docs.docker.com/engine/install/) と [Docker Compose](https://docs.docker.com/compose/install/) をインストールしてください（まだの場合）。

2. `docker-compose.yml` の内容をコピーする。

3. `docker-compose.yml` ファイルを保存するディレクトリを作成する。

```bash
mkdir beszel
cd beszel
```

4. `docker-compose.yml` ファイルを作成し、内容を貼り付けてから保存する。

::: code-group

```bash [nano]
nano docker-compose.yml
```

```bash [vim]
vim docker-compose.yml
```

```bash [emacs]
emacs docker-compose.yml
```

```bash [vscode]
code docker-compose.yml
```

:::

5. `APP_URL` 環境変数を Hub にアクセスする URL に変更する（例: ドメイン名やパブリック IP とポートが必要な場合）。

6. サービスを開始する。

```bash
docker compose up -d
```

::::
