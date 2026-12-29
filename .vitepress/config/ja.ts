import { createRequire } from "module";
import { defineConfig, type DefaultTheme } from "vitepress";

const require = createRequire(import.meta.url);
const pkg = require("../../package.json");

export const ja = defineConfig({
  lang: "ja",
  description: "軽量なサーバー監視。履歴データ、Docker統計、アラートに対応",

  themeConfig: {
    nav: nav(),

    sidebar: {
      "/ja/guide/": { base: "/ja/guide/", items: sidebarGuide() },
    },

    editLink: {
      pattern: "https://github.com/henrygd/beszel-docs/edit/main/:path",
      text: "GitHubでこのページを編集",
    },

    footer: {
      message: "MIT ライセンスの下で公開",
    },

    docFooter: {
      prev: "前のページ",
      next: "次のページ",
    },

    outline: {
      label: "ページナビゲーション",
    },

    lastUpdated: {
      text: "最終更新日",
      formatOptions: {
        dateStyle: "short",
        timeStyle: "medium",
      },
    },

    langMenuLabel: "多言語",
    returnToTopLabel: "トップへ戻る",
    sidebarMenuLabel: "メニュー",
    darkModeSwitchLabel: "テーマ",
    lightModeSwitchTitle: "明るいモードへ切り替え",
    darkModeSwitchTitle: "暗いモードへ切り替え",
  },
});

function nav(): DefaultTheme.NavItem[] {
  return [
    {
      text: "ガイド",
      link: "/ja/guide/what-is-beszel",
      activeMatch: "/ja/guide/",
    },
    {
      text: pkg.version,
      items: [
        {
          text: "リリース",
          link: "https://github.com/henrygd/beszel/releases",
        },
        {
          text: "問題の報告",
          link: "https://github.com/henrygd/beszel/issues/new/choose",
        },
      ],
    },
  ];
}

function sidebarGuide(): DefaultTheme.SidebarItem[] {
  return [
    {
      text: "はじめに",
      items: [
        { text: "Beszelとは？", link: "what-is-beszel" },
        { text: "クイックスタート", link: "getting-started" },
      ],
    },
    {
      text: "インストール",
      collapsed: false,
      items: [
        { text: "Hub インストール", link: "hub-installation" },
        { text: "Agent インストール", link: "agent-installation" },
        { text: "高度なデプロイ", link: "advanced-deployment" },
      ],
    },
    {
      text: "設定 / ガイド",
      collapsed: false,
      items: [
        { text: "追加ディスク", link: "additional-disks" },
        { text: "コンパイル", link: "compiling" },
        { text: "環境変数", link: "environment-variables" },
        { text: "GPU 監視", link: "gpu" },
        { text: "ヘルスチェック", link: "healthchecks" },
        { text: "ハートビート監視", link: "heartbeat" },
        { text: "MCP サーバー", link: "mcp" },
        { text: "ネットワーク監視", link: "network-monitors" },
        {
          text: "通知",
          link: "notifications",
          collapsed: true,
          items: [
            { text: "汎用", link: "/ja/guide/notifications/generic" },
            { text: "Bark", link: "/ja/guide/notifications/bark" },
            { text: "Discord", link: "/ja/guide/notifications/discord" },
            { text: "Gotify", link: "/ja/guide/notifications/gotify" },
            { text: "Google Chat", link: "/ja/guide/notifications/googlechat" },
            { text: "IFTTT", link: "/ja/guide/notifications/ifttt" },
            { text: "Join", link: "/ja/guide/notifications/join" },
            { text: "Lark", link: "/ja/guide/notifications/lark" },
            { text: "Mattermost", link: "/ja/guide/notifications/mattermost" },
            { text: "Matrix", link: "/ja/guide/notifications/matrix" },
            { text: "MQTT", link: "/ja/guide/notifications/mqtt" },
            { text: "Ntfy", link: "/ja/guide/notifications/ntfy" },
            { text: "OpsGenie", link: "/ja/guide/notifications/opsgenie" },
            { text: "Pushbullet", link: "/ja/guide/notifications/pushbullet" },
            { text: "Pushover", link: "/ja/guide/notifications/pushover" },
            { text: "Rocketchat", link: "/ja/guide/notifications/rocketchat" },
            { text: "Signal", link: "/ja/guide/notifications/signal" },
            { text: "Signalgrid", link: "/ja/guide/notifications/signalgrid" },
            { text: "Slack", link: "/ja/guide/notifications/slack" },
            { text: "Teams", link: "/ja/guide/notifications/teams" },
            { text: "Telegram", link: "/ja/guide/notifications/telegram" },
            { text: "Twilio", link: "/ja/guide/notifications/twlio" },
            { text: "WeCom", link: "/ja/guide/notifications/wecom" },
            { text: "Zulip Chat", link: "/ja/guide/notifications/zulip" },
          ],
        },
        { text: "OAuth / OIDC 認証", link: "oauth" },
        { text: "パッケージ更新", link: "package-updates" },
        { text: "Podman 監視", link: "podman" },
        { text: "Proxmox VE", link: "proxmox" },
        { text: "REST API", link: "rest-api" },
        { text: "リバースプロキシ", link: "reverse-proxy" },
        { text: "S.M.A.R.T. データ", link: "smart-data" },
        { text: "ストレージプール", link: "storage-pools" },
        { text: "Systemd サービス", link: "systemd" },
        { text: "ユーザーアカウント", link: "user-accounts" },
        { text: "Wi-Fi 監視", link: "wifi" },
        {
          text: "サードパーティ連携",
          collapsed: true,
          items: [
            {
              text: "Home Assistant Agent",
              link: "/ja/guide/third-party-integrations/home-assistant",
            },
            {
              text: "デスクトップアプリ",
              link: "/ja/guide/third-party-integrations/desktop-apps",
            },
            {
              text: "モバイルアプリ",
              link: "/ja/guide/third-party-integrations/mobile-apps",
            },
            {
              text: "Synology Agent パッケージ",
              link: "/ja/guide/third-party-integrations/synology-package",
            },
            {
              text: "その他",
              link: "/ja/guide/third-party-integrations/other",
            },
          ],
        },
      ],
    },
    {
      text: "トラブルシューティング",
      collapsed: false,
      items: [
        { text: "よくある問題", link: "common-issues" },
        { text: "Docker Shell", link: "docker-shell.md" },
      ],
    },
    {
      text: "About",
      collapsed: false,
      items: [
        { text: "ディスカッション", link: "support-discussion" },
        { text: "開発者ガイド", link: "developer-guide" },
        { text: "多言語とローカリゼーション", link: "multlingual-and-localization" },
        { text: "セキュリティ情報", link: "security" },
        { text: "サポート開発", link: "support-development" },
      ],
    },
  ];
}

export const search: DefaultTheme.AlgoliaSearchOptions["locales"] = {
  ja: {
    placeholder: "ドキュメント検索",
    translations: {
      button: {
        buttonText: "ドキュメント検索",
        buttonAriaLabel: "ドキュメント検索",
      },
      modal: {
        searchBox: {
          resetButtonTitle: "検索条件をクリア",
          resetButtonAriaLabel: "検索条件をクリア",
          cancelButtonText: "キャンセル",
          cancelButtonAriaLabel: "キャンセル",
        },
        startScreen: {
          recentSearchesTitle: "検索履歴",
          noRecentSearchesText: "検索履歴がありません",
          saveRecentSearchButtonTitle: "検索履歴に保存",
          removeRecentSearchButtonTitle: "検索履歴から削除",
          favoriteSearchesTitle: "お気に入り",
          removeFavoriteSearchButtonTitle: "お気に入りから削除",
        },
        errorScreen: {
          titleText: "結果が取得できません",
          helpText: "ネットワーク接続をご確認ください",
        },
        footer: {
          selectText: "選択",
          navigateText: "切り替え",
          closeText: "閉じる",
          searchByText: "提供元検索",
        },
        noResultsScreen: {
          noResultsText: "該当する結果がありません",
          suggestedQueryText: "次のクエリで検索してみてください",
          reportMissingResultsText: "このクエリは結果があるべきですか？",
          reportMissingResultsLinkText: "フィードバックする",
        },
      },
    },
  },
};
