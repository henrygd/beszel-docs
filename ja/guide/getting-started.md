# はじめに

背景情報については、[Beszelとは](./what-is-beszel.md) ページをご覧ください。

## 1. ハブの起動

ハブは単一のバイナリファイルまたは Docker / Podman で実行できます。

- [バイナリ](./hub-installation#binary)
- [Docker または Podman](./hub-installation#docker-or-podman)

<div style="height: 1px; margin: -5px 0 0"></div>

<!-- @include: ./parts/hub-docker-instructions.md -->

## 2. 管理者ユーザーの作成

ハブを起動したら、<http://localhost:8090> または選択したアドレスに移動します。

アカウント作成を求められますので：

<a href="/image/admin-creation.png" target="_blank">
  <img src="/image/admin-creation.png" height="485" width="671" alt="ユーザー作成フォームのスクリーンショット" />
</a>

## 3. 最初のシステムの設定

右上の **システム追加** ボタンをクリックして、システム作成ダイアログを開きます。ここではローカル UNIX ソケットを使用していますが、リモートエージェントも使用可能です。

> **注意**: 0.12.0 以降は、ユニバーサルトークン（`/settings/tokens`）を使用してエージェントをハブに接続でき、事前に設定する必要がなくなりました。

<a href="/image/add-system-socket-3.png" target="_blank">
  <img src="/image/add-system-socket-3.png" height="580" width="736" alt="トークンとキーが表示されたシステム作成フォームのスクリーンショット" />
</a>

## 4. エージェントの起動

:::: details Docker 手順

::: tip NOTE
コンテナの設定方法が異なる場合は、ご自由に設定してください。
:::

1. **システム追加** ダイアログから `docker-compose.yml` の内容をコピーします。

2. エージェント用のディレクトリを作成します。

```bash
mkdir beszel-agent
cd beszel-agent
```

3. `docker-compose.yml` ファイルを作成し、コピーした内容を貼り付けます。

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

4. エージェントを起動します。

```bash
docker compose up -d
```

::::

:::: details バイナリ手順
::: warning インストールスクリプトは Linux のみ対応
別の OS をご使用の場合は、適切なバイナリを手動でダウンロード・実行してください。[エージェントインストール](./agent-installation.md#binary) ページまたは [コンパイル](/guide/compiling) ページをご参照ください。
:::

1. **システム追加** ダイアログからバイナリインストールコマンドをコピーします。

2. ターミナルを開き、コマンドを実行します。

これにより正しいバイナリがダウンロードされ、`beszel` ユーザーが作成され、エージェントが起動します。また、再起動後も稼働するようにサービスが作成され、オプションで毎日の自動更新が有効になります。
::::

## 5. システムの追加完了

エージェントが起動したら、ダイアログの **システム追加** ボタンをクリックします。

追加されたシステムがテーブルに表示されます。緑色になっていれば完了です。

<a href="/image/new-system-2.png" target="_blank">
  <img src="/image/new-system-2.png" height="434" width="1838" alt="追加されたシステムが緑色で表示されたスクリーンショット" />
</a>

赤色に変わった場合は、[よくある問題](/guide/common-issues) ページをご確認ください。
