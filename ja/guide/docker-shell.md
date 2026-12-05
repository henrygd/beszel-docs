# Docker Shell

Beszelは[scratch image](https://hub.docker.com/_/scratch)を使用し、シェルはありません。これにより、コンテナ内部から `docker exec -it <container> /bin/sh` を使用してデバッグすることはできません。

ただし、カスタム Dockerfile の `build` オプションを使用して、バイナリを任意のベースイメージに移動できます。

## Dockerfileの作成

以下の内容と同じディレクトリにある `docker-compose.yml` と同じディレクトリに `Dockerfile` として保存してください：

::: code-group

```dockerfile [Hub]
FROM henrygd/beszel:latest as beszel

# 新しいベースイメージを定義
FROM alpine:latest

# ツールを追加 (curl, telnet, traceroute, netstat, host, nslookup, dig, delv)
RUN apk add --no-cache bash curl busybox-extras bind-tools

# バイナリを新しいイメージにコピー
COPY --from=beszel /beszel /beszel

ENTRYPOINT [ "/beszel" ]
CMD ["serve", "--http=0.0.0.0:8090"]
```

```dockerfile [Agent]
FROM henrygd/beszel-agent:latest as beszel

# 新しいベースイメージを定義
FROM alpine:latest

# ツールを追加 (curl, telnet, traceroute, netstat, host, nslookup, dig, delv)
RUN apk add --no-cache bash curl busybox-extras bind-tools

# バイナリを新しいイメージにコピー
COPY --from=beszel /agent /agent

ENTRYPOINT ["/agent"]
```

:::

## `docker-compose.yml`の更新

`image` キーを削除し、サービスに `build` キーを追加してください：

::: code-group

```yaml [Hub]
beszel:
  image: henrygd/beszel # [!code --]
  build: . # [!code ++]
```

```yaml [Agent]
beszel-agent:
  image: henrygd/beszel-agent # [!
  build: . # [!code ++]
```

:::

## コンテナを再起動してシェルにアクセス

```bash
docker-compose up -d --build
docker exec -it <container> bash
```

## 複数のDockerfileを1つのcomposeファイルで使用する場合

ハブとエージェントが同じ compose ファイルにあり、両方をデバッグしたい場合はこのアプローチを使用してください。

dockerfile に異なる名前を付け、例えば `Dockerfile_hub` と `Dockerfile_agent` とし、`docker-compose.yml` の `build` キーを更新してください：

```yaml
beszel:
  build:
    context: .
    dockerfile: Dockerfile_hub

beszel-agent:
  build:
    context: .
    dockerfile: Dockerfile_agent
```
