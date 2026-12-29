# デスクトップアプリケーション

Beszel の非公式デスクトップクライアントは第三者が管理しています。デバイスからアクセス可能な稼働中の Beszel インスタンスが必要です。

## BeszelBar（macOS）

**BeszelBar** は Beszel 用の非公式ネイティブ macOS メニューバークライアントです。

- **GitHub:** [Loriage/BeszelBar](https://github.com/Loriage/BeszelBar)

### 機能

- **システム概要** — すべてのサーバーをステータス、CPU、メモリ、ディスク使用量とともに一目で確認できます。  
- **システム詳細** — 温度、稼働時間、詳細な使用状況バーをホバーで表示します。  
- **コンテナ監視** — Docker コンテナのヘルスステータス、リソース使用状況、イメージ情報を表示します。  
- **アラート** — トリガー条件付きのアクティブアラートをメニューバーアイコンに反映します。  
- **マルチハブ対応** — 複数の Beszel インスタンス（例：仕事、自宅、個人）を管理し、切り替え可能です。  
- **自動更新** — 10 秒から 5 分まで設定可能なポーリング間隔。  
- **洗練された体験** — Native SwiftUI + AppKit、Keychain 認証情報保存、署名済みかつノータリゼーション済み。

### インストール

- Homebrew でインストール: `brew install --cask loriage/tap/beszelbar`、または  
- 最新リリースを [Releases](https://github.com/Loriage/BeszelBar/releases) からダウンロード。
