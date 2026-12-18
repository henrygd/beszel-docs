# モバイルアプリケーション

非公式の Beszel クライアントは第三者が維持しています。デバイスから使用するには、動作中の Beszel インスタンスへのアクセスが必要です（例：インターネット経由またはローカルネットワーク）。

## Beszel Companion (iOS)

**Beszel Companion** は Beszel の非公式ネイティブ iOS クライアントです。

- **GitHub:** [Loriage/Beszel-Swift-App](https://github.com/Loriage/Beszel-Swift-App)
- **App Store:** [Beszel on the App Store](https://apps.apple.com/us/app/beszel/id6747600765)

### 機能

- **カスタムダッシュボード** — 検索と並べ替えが可能なホーム画面にお気に入りのチャートをピン留め。
- **システム統計** — Beszel のほぼすべての指標のチャート：CPU、メモリ、スワップ、ディスク、ネットワーク、温度、GPU など。
- **コンテナ統計** — CPU、メモリ、ネットワーク使用量、ログと詳細。
- **インタラクティブチャート** — 時間範囲のフィルタリング（直近 1 時間、24 時間、7 日など）。
- **アラートと通知** — アクティブなアラートの表示と、システムダウンや閾値トリガー時のプッシュ通知受信（CPU、メモリ、温度、GPU など）。
- **複数インスタンス対応** — 1 つのアプリで複数の Beszel ハブを管理。
- **ウィジェット** — ホームとロック画面のウィジェット。
- **安全な接続** — SSO / OAuth、クライアント証明書による mTLS、二要素認証、キーチェーン認証情報ストレージ。`beszel-companion://redirect` を SSO プロバイダーのリダイレクト URI に追加。
- **洗練された体験** — Face ID / パスコードロックとテーマサポート。
- **ローカライゼーション** — 英語、フランス語、ポーランド語。[Crowdin でコントリビュート](https://crowdin.com/project/beszel-swift-app)。

### インストール

- [App Store] からインストール、または
- `.ipa` を [releases](https://github.com/Loriage/Beszel-Swift-App/releases) からサイドロード。
  ::: tip
  ホーム画面にウィジェットが機能しない場合、`.ipa` をサイドロードしてインストールするとフル機能は使用できません。フル機能を利用するには App Store 版を使用してください。
  :::

## Beszel Mobile (Android & iOS)

**Beszel Mobile** は Beszel のクロスプラットフォームクライアント（Flutter）で、Android と iOS に対応しています。

- **GitHub:** [bayroqdor/beszel-android](https://github.com/bayroqdor/beszel-android)

### 機能

- **ダッシュボード** — サーバーをリアルタイムで表示、CPU、メモリ、ディスク使用量。
- **詳細モニタリング** — タスクマネージャー風ビュー、各コアの CPU、ネットワークトラフィック（アップロード/ダウンロード）すべて。
- **セキュリティ** — PIN 保護と生体認証ロック（指紋または Face ID）。
- **履歴** — CPU、RAM、ディスク、ネットワーク使用量のインタラクティブチャート（例：最大 24 時間、サーバーによる）。
- **マルチ OS** — Android と iOS（iOS 14+）に最適化。
- **TrollStore** — TrollStore ユーザー向けの署名なし IPA ビルド。

### インストール

**Android:** [Releases](https://github.com/bayroqdor/beszel-android/releases) から最新 APK をダウンロード。
**iOS:**

- **TrollStore:** Releases から `Beszel.ipa` をダウンロードし TrollStore でインストール。
- **標準:** AltStore、Sideloadly、開発者アカウントでアプリに署名しインストール（ビルド手順は [プロジェクト README](https://github.com/bayroqdor/beszel-android?tab=readme-ov-file) 参照）。

## Homelab Dashboard (Android & iOS)

**Homelab Dashboard** はホームラボ管理用のネイティブデュアルプラットフォームアプリで、Beszel 統合に加えて Portainer、Pi-hole、Gitea に対応しています。

- **GitHub:** [JohnnWi/homelab-project](https://github.com/JohnnWi/homelab-project)

### 機能

- **Beszel モニタリング** — 接続された全ノードの CPU、メモリ、ディスク使用量。
- **マルチサービス** — Portainer、Pi-hole、Gitea、Beszel の統合ダッシュボード。
- **ネイティブ UI** — iOS（Swift 6 + SwiftUI）と Android（Kotlin + Jetpack Compose）。
- **ローカライゼーション** — 英語、イタリア語、フランス語、スペイン語、ドイツ語。

### インストール

**iOS:** Xcode 16.0+ でソースからビルド（`HomelabSwift/Homelab.xcodeproj` を開く）。
**Android:** [Releases](https://github.com/JohnnWi/homelab-project/releases) から APK をダウンロードまたは Android Studio でビルド。

## サマリー

| アプリ | プラットフォーム | ソース / ストア |
| --- | --- | --- |
| Beszel Companion | iOS | [App Store](https://apps.apple.com/us/app/beszel/id6747600765) · [GitHub](https://github.com/Loriage/Beszel-Swift-App) |
| Beszel Mobile | Android, iOS | [GitHub](https://github.com/bayroqdor/beszel-android) (Releases の APK / IPA) |
| Homelab Dashboard | Android, iOS | [GitHub](https://github.com/JohnnWi/homelab-project) (APK / ソースからビルド) |

これらのプロジェクトは公式の Beszel プロジェクトとは提携していません。問題や機能要望はそれぞれの GitHub リポジトリを利用してください。
