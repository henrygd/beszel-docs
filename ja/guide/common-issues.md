# 一般的な問題

もし本項目に記載がない問題については、[GitHub Issues](https://github.com/henrygd/beszel/issues) や [Discussions](https://github.com/henrygd/beszel/discussions) で解決策を検索してください。コミュニティ運営の [Matrix ルーム](https://matrix.to/#/#beszel:matrix.org) で質問することもできます。

## エージェントが接続していない

ログページ (`/_/#/logs`) の PocketBase でエラー情報の確認を行ってください。以下の2方向の通信のいずれかが機能している必要があります。

エージェントがハブへ WebSocket 接続を開始するため、`/api/beszel/agent-connect` エンドポイントがアクセス可能であることを確認してください。[リバースプロキシを使用している場合](./reverse-proxy.md)、WebSocket 接続をプロキシできるように設定してください。

ハブがエージェントへ TCP 接続を開始するため、エージェントシステムのポートがブロックされていないことを確認してください。

SSH 接続モードを使用しており、ハブホストが `iptables -P FORWARD DROP` の場合、接続がサイレントに失敗する可能性があります。その場合は WebSocket モードに切り替えるか、ハブホストで転送パケットを許可してください。

1. アクティブなファイアウォール（iptables など）やクラウドプロバイダーのファイアウォール設定を確認します。該当する場合、TCP 接続を許可するインバウンドルールを追加してください。
2. 代わりに WireGuard、Tailscale ([動画手順](https://www.youtube.com/watch?v=O_9wT-5LoHM))、Cloudflare Tunnel ([手順](https://github.com/henrygd/beszel/discussions/250))、Pangolin ([手順](https://github.com/henrygd/beszel/discussions/1163)) などのソフトウェアを使用して、ファイアウォールを確実に回避してください。

別のデバイスからネットワーク上の `telnet <agent-ip> <port>` を実行して接続性をテストできます。

## Docker で同じシステムのハブとエージェントを接続する

ローカルエージェントに接続する際、`localhost` は機能しません。コンテナが異なるネットワークにあるためです。接続の推奨方法は unix ソケットを使用することです。

<!-- @include: ./parts/hub-docker-instructions.md -->

## リアルタイム統計が機能しない / 変更が保存されない

プロキシレベルで gzip や別のエンコードが適用されていないか確認してください。

Web UI は SSE を機能させるために、コンテンツタイプ `text/event-stream` の圧縮を無効にする必要があります。

Coolify を使用している場合、ハブサービス設定で "Enable gzip compression" のチェックを外してください。

## 正しいファイルシステムの特定

ルートディスク統計の FILESYSTEM 環境変数を `FILESYSTEM` で指定してください。

設定されていない場合、エージェントは `/` がマウントされたパーティションを探し、それを使用します。コンテナ内では正しく機能しない可能性があるため、この値を設定することが推奨されます。正しいファイルシステムを見つける方法は以下の通りです:

- `lsblk` を実行し、"NAME" の下のオプションを選択。
- `df -h` を実行し、"Filesystem" の下のオプションを選択。
- `sudo fdisk -l` を実行し、"Device" の下のオプションを選択。

## 自己署名証明書の問題 in Docker

Docker コンテナで自己署名証明書を使用するサービスに接続する際、TLS 証明書検証エラーが発生することがあります。

エラーは通常以下のようになります:

```
tls: failed to verify certificate: x509: certificate signed by unknown authority
```

この問題を解決するには、カスタム CA 証明書を Docker コンテナに提供してください。

1. ホストシステムに CA 証明書ファイル (例: `custom-ca.crt`) を保存
2. コンテナの証明書ディレクトリにマウント:

```yaml
volumes:
  - /path/to/custom-ca.crt:/etc/ssl/certs/custom-ca.crt:ro
```

この解決策を実装した後、自己署名証明書を使用するサービスへの接続は正常に機能するはずです。

## Docker コンテナのチャートが空または表示されない

コンテナチャートにデータが表示されない、または全く表示されない場合、cgroup のメモリ集計を有効にする必要があるかもしれません。`docker stats` を実行して確認してください。ゼロのメモリ使用量が表示された場合、以下のガイドで問題を解決してください:

<https://akashrajpurohit.com/blog/resolving-missing-memory-stats-in-docker-radar-pi/>

## ルートレスエージェントでの Docker 統計不足

[issue #640](https://github.com/henrygd/beszel/issues/640) を参照してください。そこには [tercerapersona](https://github.com/tercerapersona) が投稿した解決策があります。CPU 統計が欠落している場合は、ユーザーの正しいソケットパスを使用し、[cgroup CPU 委任を有効にする](https://rootlesscontaine.rs/getting-started/common/cgroup2/#enabling-cpu-cpuset-and-io-delegation) してください。

その他のホストレベルのメトリクス (センサー、ファン、バッテリー、GPU、ZFS、S.M.A.R.T.、systemd サービス) もルートレスコンテナでは利用できない場合があります。必要な場合は、[バイナリエージェント](./agent-installation.md#binary) を使用してください。

## Podman: ソケットの権限エラー (SELinux)

Fedora、RHEL など SELinux 強制環境のコンテナでエージェントが実行され、`dial unix /run/podman/podman.sock: connect: permission denied` とログに出力される場合、SELinux が接続をブロックしています。Podman ガイドの [SELinux セクション](./podman.md#selinux) を参照してください。

## Docker コンテナの接続安定性不足

エージェントシステムの Docker バージョンを可能な限りアップグレードしてください。Docker 24 およびそれ以前のバージョンにバグがあり、この問題が発生する可能性があります。エージェント側に回避策を実装しましたが、完全な修正ではありません。

## 月/週レコードが正しく記録されない

長い期間のレコードは、短い期間の統計から平均化して作成されます。エージェントはデータが完全なセットになるまで中断せずに実行されている必要があります。

エージェントを 1 分以上一時停止/再開すると、不完全なデータとなり、現在の間隔のタイミングがリセットされます。

## Authelia 前方認証が機能しない

Authelia v4.39.15 以降で前方認証を使用しており、認証問題 (繰り返しのログインプロンプトや認可エラー) が発生している場合、Authelia 設定に `authn_strategies` を追加する必要があるかもしれません。

Authelia `configuration.yml` の前方認証エンドポイント設定を以下のように更新してください:

```yaml
server:
  # ...
  endpoints:
    authz:
      forward-auth:
        implementation: 'ForwardAuth'
        authn_strategies:
          - name: 'CookieSession'
```

詳細は [issue #1482](https://github.com/henrygd/beszel/issues/1482) を参照してください。
