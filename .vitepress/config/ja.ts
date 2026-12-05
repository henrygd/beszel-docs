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
      text: "最終更新:",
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
