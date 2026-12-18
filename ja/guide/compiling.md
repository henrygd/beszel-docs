<script setup>
  import pkg from '../../package.json'
</script>

# コンパイル

両方のハブとエージェントは Go で書かれているため、ご自身でビルドすることも、別のプラットフォーム向けにクロスコンパイルすることも簡単にできます。まだインストールしていない場合は、先に [Go をインストール](https://go.dev/doc/install) してください。

## リポジトリのクローン

```bash-vue
# リポジトリをクローン
git clone --branch v{{pkg.version}} --depth 1 https://github.com/henrygd/beszel.git
# リポジトリへ移動
cd beszel
```

## Makefile の使用

`make` を実行します。これによりバイナリを含む `build` ディレクトリが作成されます。

```bash
# エージェントとハブの両方をビルド
make
# エージェントのみをビルド
make build-agent
# ハブのみをビルド (Node または Bun が必要)
make build-hub
```

別のプラットフォーム向けにビルドすることもできます。

```bash
make OS=freebsd ARCH=arm64
```

有効なオプションの一覧は `go tool dist list` を実行して確認してください。

## 手動コンパイル

### 依存関係の準備

```bash
go mod tidy
```

### エージェント

`src/cmd/agent` に移動し、現在のディレクトリにバイナリを作成する以下のコマンドを実行します。

```bash
go build -ldflags "-w -s" .
```

::: tip Windows ビルドには追加の手順が必要
Windows 実行ファイルには [LibreHardwareMonitorLib](https://github.com/LibreHardwareMonitor/LibreHardwareMonitor) と .NET ラッパーを埋め込むため、先にこれをビルドする必要があります:

```bash
dotnet build -c Release ./agent/lhm/beszel_lhm.csproj
```

:::

### ハブ

ハブはウェブ UI をバイナリに埋め込むため、ウェブサイトを先にビルドする必要があります。私は [Bun](https://bun.sh/) を使用しますが、Node.js を使用しても構いません:

```bash
cd src/site
bun install
bun run build
```

その後、`src/cmd/hub` で:

```bash
go build -ldflags "-w -s" .
```

### クロスコンパイル

環境変数 `GOOS` と `GOARCH` を使用して、別のプラットフォーム向けにクロスコンパイルできます。

例えば、FreeBSD ARM64 向けにビルドするには:

```bash
GOOS=freebsd GOARCH=arm64 go build -ldflags "-w -s" .
```

有効なオプションの一覧は `go tool dist list` を実行して確認してください。
