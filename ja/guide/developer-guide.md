# 開発者ガイド

Beszelへの貢献に関心をお寄せいただき、ありがとうございます！

貢献は歓迎されますが、重要な変更を行う場合は、ディスカッションや課題で事前にご相談いただくことをおすすめします。

## 前提条件

- Go 1.25.1以降（Goコードの変更用）
- Bun 1.1以降またはNode 18以降（Web UIの変更用）

まだの場合は、[リポジトリをフォーク](https://github.com/henrygd/beszel/fork) し、フォークしたリポジトリをローカルにクローンして作業してください。

```bash
git clone https://github.com/your_username/beszel.git
```

::: tip 別々のブランチで別々の変更を行う
バグ修正や機能ごとに新しいブランチを作成することを推奨します。
複数のプルリクエストを提出する予定がある場合は、変更を別々に管理し、レビューしやすくするために必要です。
:::

## 開発環境

プロジェクトを作業するために、次の3つのプロセスを起動する必要があります。

1. ハブ（Go）
2. エージェント（Go）
3. Web UI（TypeScript / Vite）

それぞれを開始する `make` コマンドがあります。

```bash
# ハブの起動
make dev-hub
# エージェントの起動
make dev-agent KEY="..." TOKEN="..." HUB_URL="..."
# Web UIの起動
make dev-server
```

あるいは、すべてのプロセスを一括で起動することもできます。

```bash
make -j dev KEY="..." TOKEN="..." HUB_URL="..."
```

Web UIは [http://localhost:8090](http://localhost:8090) で表示されます。

::: tip
`entr` がインストールされている場合、ハブ / エージェントはコードを保存すると自動的に再構築されます。
:::

## 生成されたロケールファイルを除外

Web UIを `build` コマンドでビルドすると、`locales` ディレクトリ内の多くの言語ファイルが更新されます。

これらの変更をコミットしないよう、`.git/info/exclude` にディレクトリを除外してください。

```bash
echo "locales/" >> .git/info/exclude
```

## VSCode 設定

以下の VSCode 設定を使用すると、プロジェクトの作業が容易になります。ご意見や改善点があればお知らせください。

### `.vscode/settings.json`

```json
{
  "go.buildFlags": ["-tags=testing,development,no_ui"],
  "biome.configurationPath": "./internal/site/biome.json",
  "biome.lsp.bin": "./internal/site/node_modules/@biomejs/biome/bin/biome"
}
```

### `.vscode/launch.json`

```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Start hub",
      "type": "go",
      "request": "launch",
      "mode": "auto",
      "cwd": "${workspaceFolder}/internal/cmd/hub",
      "program": "${workspaceFolder}/internal/cmd/hub/hub.go",
      "args": ["serve"]
    },
    {
      "name": "Start agent",
      "type": "go",
      "request": "launch",
      "mode": "auto",
      "cwd": "${workspaceFolder}/internal/cmd/agent",
      "env": {
        "KEY": "<key>",
        "TOKEN": "<token>",
        "HUB_URL": "http://localhost:8090"
      },
      "program": "${workspaceFolder}/internal/cmd/agent/agent.go"
    }
  ]
}
```
