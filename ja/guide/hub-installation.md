# ハブインストール

Beszel は Docker/Podman または単一バイナリファイルでのインストールをサポートしています。

::: tip
初めて Beszel を設定する場合は、[Getting Started](./getting-started.md) ガイドをご確認ください。
:::

## Docker または Podman {#docker-or-podman}

すべての方法は、Beszel サービスをポート `8090` で起動し、`./beszel_data` ディレクトリを永続ストレージとしてマウントします。

::: code-group

```yaml [docker-compose.yml]
services:
  beszel:
    image: henrygd/beszel
    container_name: beszel
    restart: unless-stopped
    environment:
      - APP_URL=http://localhost:8090
    ports:
      - 8090:8090
    volumes:
      - ./beszel_data:/beszel_data
```

```bash [docker run]
docker volume create beszel_data && \
docker run -d \
  --name beszel \
  --restart=unless-stopped \
  --volume beszel_data:/beszel_data \
  -e APP_URL=http://localhost:8090 \
  -p 8090:8090 \
  henrygd/beszel
```

```bash [podman run]
podman volume create beszel_data && \
podman run -d \
  --name beszel \
  --restart=unless-stopped \
  --volume beszel_data:/beszel_data \
  -e APP_URL=http://localhost:8090 \
  -p 8090:8090 \
  docker.io/henrygd/beszel
```

:::

<!--@include: ./parts/hub-docker-instructions.md-->

## バイナリ {#binary}

Beszel は純粋な Go で記述されており、事前ビルドバイナリが利用できない場合は容易にコンパイル（またはクロスコンパイル）できます。

### 1. Linux / FreeBSD インストールスクリプト

このコマンドは最新のバイナリをダウンロードし、システムサービスとして起動します。

- `-u` : アンインストール
- `-p <port>` : ポート番号を指定（デフォルト: 8090）
- `-c <url>` : カスタム GitHub ミラー URL を使用（例: https://ghfast.top/）
- `--auto-update`: 毎日自動更新を有効にする
- `-h`: ヘルプを表示

```bash
curl -sL https://get.beszel.dev/hub -o /tmp/install-hub.sh && chmod +x /tmp/install-hub.sh && /tmp/install-hub.sh
```

### 2. 手動ダウンロードと起動（Linux、FreeBSD、その他）

::: details クリックで展開/折りたたみ

#### ダウンロード

サーバーの CPU アーキテクチャに合致した最新バイナリを [releases](https://github.com/henrygd/beszel/releases) からダウンロードし、手動で実行してください。サービスを作成して再起動後も起動できるようにします。

```bash
curl -sL "https://github.com/henrygd/beszel/releases/latest/download/beszel_$(uname -s)_$(uname -m | sed -e 's/x86_64/amd64/' -e 's/armv6l/arm/' -e 's/armv7l/arm/' -e 's/aarch64/arm64/').tar.gz" | tar -xz -O beszel | tee ./beszel >/dev/null && chmod +x beszel
```

#### ハブ起動

```bash
./beszel serve --http "0.0.0.0:8090"
```

#### ハブ更新

```bash
./beszel update
```

#### サービス作成（オプション）

システムが systemd を使用している場合、サービスを作成して再起動後もハブが起動するようにできます。

1. 設定ファイルを `/etc/systemd/system/beszel.service` に作成し、`{/path/to/working/directory}` を実行ディレクトリに置き換えてください。非 root ユーザーでも書き込み権限があれば使用できます。

```ini
[Unit]
Description=Beszel Hub
After=network.target

[Service]
Type=simple
Restart=always
RestartSec=3
User=root
WorkingDirectory={/path/to/working/directory}
ExecStart={/path/to/working/directory}/beszel serve --http "0.0.0.0:8090"

[Install]
WantedBy=multi-user.target
```

2. サービスを有効化し、起動します。

```bash
sudo systemctl daemon-reload
sudo systemctl enable beszel.service
sudo systemctl start beszel.service
```

:::

### 3. 手動コンパイルと起動（すべてのプラットフォーム）

::: details クリックで展開/折りたたみ

#### コンパイル

[Compiling](/guide/compiling) を参照し、ハブを自分でコンパイルする方法をご確認ください。

#### ハブ起動

```bash
./beszel serve --http "0.0.0.0:8090"
```

#### ハブ更新

```bash
./beszel update
```

#### サービス作成（オプション）

システムが systemd を使用している場合、サービスを作成して再起動後もハブが起動するようにできます。

1. 設定ファイルを `/etc/systemd/system/beszel.service` に作成し、`{/path/to/working/directory}` を実行ディレクトリに置き換えてください。非 root ユーザーでも書き込み権限があれば使用できます。

```ini
[Unit]
Description=Beszel Hub
After=network.target

[Service]
Type=simple
Restart=always
RestartSec=5
User=root
WorkingDirectory={/path/to/working/directory}
ExecStart={/path/to/working/directory}/beszel serve --http "0.0.0.0:8090"

[Install]
WantedBy=multi-user.target
```

2. サービスを有効化し、起動します。

```bash
sudo systemctl daemon-reload
sudo systemctl enable beszel.service
sudo systemctl start beszel.service
```

:::

## ハブのバックアップ

ハブのバックアップ方法は次の 2 つです。

1. ハブの `/#/settings/backups` 機能を使用し、ディスクまたは S3 互換ストレージへ保存し、そこから復元できます。

2. ハブを停止し、`beszel_data` ディレクトリ全体をコピーします。
