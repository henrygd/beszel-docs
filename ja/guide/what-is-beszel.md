# ビーゼルとは何ですか？

ビーゼルは、Docker の統計情報、履歴データ、アラート機能を提供する軽量サーバー監視プラットフォームです。

フレンドリーなウェブインターフェース、シンプルな設定、箱から出してすぐに使用できる点が特徴です。自動バックアップ、マルチユーザー、OAuth 認証、API アクセスに対応しています。

<div style="display: flex; flex-wrap: wrap; gap: .5em; margin: 1.6em 0 -.3em">
  <a href="https://hub.docker.com/r/henrygd/beszel-agent" target="_blank">
    <img height="20" width="171" src="https://img.shields.io/docker/image-size/henrygd/beszel-agent/latest?logo=docker&label=agent%20image%20size" alt="Hub Docker Image Size" />
  </a>
  <a href="https://hub.docker.com/r/henrygd/beszel" target="_blank">
    <img height="20" width="169" src="https://img.shields.io/docker/image-size/henrygd/beszel/latest?logo=docker&label=hub%20image%20size" alt="Agent Docker Image Size" />
  </a>
  <a href="https://github.com/henrygd/beszel/blob/main/LICENSE" target="_blank">
    <img height="20" width="78" src="https://img.shields.io/github/license/henrygd/beszel?color=%239944ee" alt="MIT license" />
  </a>
  <a href="https://crowdin.com/project/beszel" target="_blank">
    <img height="20" width="97" src="https://badges.crowdin.net/beszel/localized.svg" alt="Crowdin translations" />
  </a>
</div>

## 特徴

- **軽量**: 主要なソリューションより小さく、リソース消費が少ないです。
- **シンプル**: 簡単な設定で最小限の手動構成が必要です。
- **アラート**: ほとんどの指標に対する設定可能なアラート。多数の通知サービスに対応しています。
- **Docker 統計**: 各コンテナの CPU、メモリ、ネットワーク使用履歴を追跡します。
- **ネットワーク監視**: エージェントから直接応答時間と中断を監視します。
- **S.M.A.R.T.**: ディスクの健康データと故障通知。
- **マルチユーザー**: ユーザーは自身のシステムを管理。管理者はユーザー間でシステムを共有可能です。
- **OAuth / OIDC**: 多数の OAuth2 プロバイダーをサポート。パスワード認証は無効化可能です。
- **自動バックアップ**: ディスクまたは S3 互換ストレージへの保存と復元が可能です。

<!-- - **REST API**: Use or update your data in your own scripts and applications. -->

## アーキテクチャ

ビーゼルは、**ハブ** と **エージェント** の二つのコンポーネントで構成されています。

- **ハブ**: PocketBase 上に構築されたウェブアプリケーションで、接続されたシステムの閲覧・管理ダッシュボードを提供します。
- **エージェント**: 監視対象のシステム上で動作し、システム指標をハブへ通信します。

## スクリーンショット

<div style="display: grid; gap: 15px;">
  <a href="/image/dashboard.png" target="_blank">
    <img src="/image/dashboard.png" height="967" width="1419" alt="ダッシュボードページ 複数の接続システムを表示" /> 
  </a>
  <a href="/image/system-full.png" target="_blank">
    <img src="/image/system-full.png" height="2551" width="1422" alt="システムページ 詳細な指標を表示" /> 
  </a>
  <a href="/image/settings-notifications.png" target="_blank">
    <img src="/image/settings-notifications.png" height="928" width="1429" alt="通知設定ページ" /> 
  </a>
</div>

## 対応指標

- **CPU 使用率** - ホストシステムと Docker / Podman コンテナ。
- **メモリ使用率** - ホストシステムとコンテナ。スワップと ZFS ARC を含む。
- **ディスク使用率** - ホストシステム。複数パーティションとデバイスをサポート。
- **ディスク I/O** - ホストシステム。複数パーティションとデバイスをサポート。
- **ネットワーク使用率** - ホストシステムとコンテナ。
- **ロード平均** - ホストシステム。
- **温度** - ホストシステムセンサー。
- **ファン速度** - ホストシステムセンサー（Linux、/sys/class/hwmon）。
- **GPU 使用率 / 電力** - Nvidia、AMD、Intel。
- **バッテリー残量** - ホストシステムと一部周辺機器。
- **コンテナ** - 実行中の Docker / Podman コンテナのステータスと指標。
- **Proxmox VE** - 仮想マシンと LXC コンテナのステータスと指標。詳細は [Proxmox VE](./proxmox) を参照。
- **S.M.A.R.T.** - ホストシステムディスクの健康情報（eMMC ウェア/EOL と Linux mdraid アレイの健康情報を sysfs で提供）。
- **ZFS** - プール容量、使用率、健康度、I/O スループット、スクラブステータス、データセット使用率。
- **ネットワークモニター** - ICMP、TCP、HTTP、DNS の応答時間とパケットロスをエージェントから測定。詳細は [ネットワークモニタリング](/guide/network-monitors) を参照。
