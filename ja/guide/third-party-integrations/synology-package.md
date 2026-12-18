# Synology NAS エージェントパッケージ

ベズゼルエージェントは任意のSynology NASにSynologyパッケージとしてインストールできます。これにより、エージェントはDockerをサポートしていないデバイス上で実行でき、SynologyのDSMオペレーティングシステムとの統合された体験が提供されます。

このパッケージとドキュメントは当初 [not-first](https://github.com/not-first/) によって作成され、[SynoCommunityパッケージリポジトリ](https://synocommunity.com/package/beszel-agent) にメンテナの協力を得て公開されました。コードはオープンソースで、[Github](https://github.com/SynoCommunity/spksrc/tree/master/spk/beszel-agent) で閲覧できます。

## 開始前に

### SynoCommunityリポジトリの追加

::: info **DSM6または以下の場合**

   NASに管理者としてログインし、以下へ移動します:
   - メインメニュー → パッケージセンター → 設定
   - Trust Level を「Synology Inc. および信頼できる発行元」に設定
:::

パッケージセンター設定のパッケージソースタブで:
- **追加** をクリック
- Name に `SynoCommunity` と入力
- Location に `https://packages.synocommunity.com/` と入力
- **OK** をクリックして検証

## Beszel Agentパッケージのインストール

1. パッケージセンターを開き、**コミュニティ**タブへ移動
2. `beszel agent` を検索
3. **インストール** をクリック

- または、[SynoCommunity](https://synocommunity.com/package/beszel-agent) からパッケージの最新バージョンをダウンロードし、パッケージセンターで **手動インストール** をクリックして手動でインストールすることもできます。

インストール直後に設定画面が表示されます。次のセクションでこれらの設定の入力方法を参照してください。

## Beszel Agentの設定

インストールプロセス中に、ベズゼルエージェントの設定詳細の入力が求められます。

<a href="/image/synology-agent-package-setup-ui.png" target="_blank">
   <img src="/image/synology-agent-package-setup-ui.png" height="146" width="554" alt="Beszel agent package configuration screen" />
</a>

#### 公開鍵

**必須。** ベズゼルエージェントの公開鍵を入力します。

::: info
   WebSocket接続を使用する場合、`HUB_URL` と `TOKEN` 環境変数を「その他の環境変数」フィールドに指定し、本フィールドは空のままにします。
:::

#### 監視するファイルシステム

**任意。** `EXTRA_FILESYSTEMS` 環境変数の値を設定します。詳細は [関連ドキュメント](../additional-disks#バイナリエージェント) を参照してください。

デフォルトではベズゼルエージェントはルートファイルシステム (`/`) のみを監視し、NASのすべてのディスクが含まれるとは限りません。追加のファイルシステムを監視するには `/volume{n}__Label` 形式を指定し、カンマで区切ります。外部USBドライブが接続されている場合は `/volumeUSB{n}/usbshare__Label` 形式が使用できます。

**例:** `/volume1__Main Storage,/volumeUSB1/usbshare__External Backup`

#### SMARTモニタリング

**任意。** `ENABLE_SMART` 環境変数の値を設定します。詳細は [関連ドキュメント](../environment-variables#smart-devices) を参照してください。空のままにするとSMARTモニタリングは無効になります。

::: warning
この変数を設定した後、ベズゼルエージェントがドライブのSMARTデータを読み取るために必要な権限を取得する手順を実行する必要があります。

1. SynoCommunityリポジトリから `SynoCli Disk Tools` パッケージをインストール
2. NAS上で次のコマンドを実行（SSHセッションまたは手動タスク）:
   `sed -i 's/package/root/g' /var/packages/beszel-agent/conf/privilege`

*この作業はインストール後およびパッケージ更新後に行う必要があり、特権ファイル変更後にベズゼルエージェントを再起動します。起動時にこのプロセスを自動化するためにスケジュールタスクを使用できます。*
:::

指定するドライブの形式は `/dev/sd{x}:sat` で、カンマで区切ります。NASのターミナルで `/usr/local/bin/smartctl --scan` を実行してドライブを確認できます。`:sat` サフィックスはベズゼルがSMARTデータを読み取るために必要で、ドライブが `sat` タイプでなくても含める必要があります。

**例:** `/dev/sda:sat,/dev/sdb:sat,/dev/sdc:sat`

- `/dev/sda:sat` はドライブ1
- `/dev/sdb:sat` はドライブ2
- `/dev/sdr:sat` は通常外部USBドライブ

::: info
ディスクが `sat` タイプでなくても、Synology `smartctl` がSMARTデータを読み取るために必要な形式と思われます 🤷。
:::

---

#### その他の環境変数

**任意。** エージェントの設定に必要なその他の環境変数を設定します。セミコロン区切りのリストで指定します。

例えば、デフォルトのSSHの代わりにWebSocket接続を有効にする場合、`HUB_URL=<url>;TOKEN=<token>` のように設定します。
