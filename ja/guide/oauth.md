# OAuth / OIDC  
ユーザーを OAuth2 プロバイダー（GitHub や Google など）またはカスタム OpenID Connect プロバイダー（Authelia や Zitadel など）で認証できます。

:::tip Redirect URL  
OAuth2 アプリを作成する際は、コールバック/リダイレクト URL として **`<your-beszel-url>/api/oauth2-redirect`** を使用してください。  
:::

## セットアップ  

1. `/_/#/settings` で「Hide collection create and edit controls」スイッチをオフにします。  

[![hide-collection-create-and-edit-controls](/image/edit-toggle-off.png)](/image/edit-toggle-off.png)  

2. `users` コレクションを編集します。  

[![edit-users-collection](/image/edit-users-collection.png)](/image/edit-users-collection.png)  

3. 「Options」タブで OAuth2 を有効にし、プロバイダーを追加します。  

[![edit-users-collection-options](/image/oauth-settings.png)](/image/oauth-settings.png)  

4. `/_/#/settings` でスイッチをオンに戻します。  

[![hide-collection-create-and-edit-controls](/image/edit-toggle-on.png)](/image/edit-toggle-on.png)  

## パスワードログインの無効化  
パスワードログインを無効にするには、ハブ環境変数で `DISABLE_PASSWORD_AUTH=*** を設定します。  

PocketBase で直接変更すると、次回再起動時に `DISABLE_PASSWORD_AUTH` の値が上書きされますのでご注意ください。  

## ユーザーの自動作成  
Beszel では自動ユーザー作成はデフォルトで無効です。有効化するには、ハブ環境変数で `USER_CREATION=true` を設定してください。  

## 対応する外部プロバイダー  
ユーザーが既存アカウントで認証できる、主要プラットフォームが提供する公開のアイデンティティサービスです。  

- Apple  
- Bitbucket  
- Discord  
- Facebook  
- Gitea  
- Gitee  
- GitHub  
- GitLab  
- Google  
- Instagram  
- Kakao  
- Linear  
- LiveChat  
- Microsoft  
- monday.com  
- Notion  
- Patreon (v2)  
- Spotify  
- Strava  
- Trackt  
- Twitch  
- Twitter  
- VK  
- WakaTime  
- Yandex  
- ZITADEL  

## セルフホスト / カスタム ID プロバイダー  
自社でホスト・管理できる OpenID Connect（OIDC 準拠）サービスです。組織内の認証を一元化する場合に利用します。  

これは完全なリストではなく、動作確認済みのプロバイダーです。別のものを使用している場合は自由に追加してください。  

- [Authelia](https://www.authelia.com/integration/openid-connect/beszel/)  
- [authentik](https://integrations.goauthentik.io/monitoring/beszel/)  
- Gitea  
- GitLab  
- [Kanidm](https://kanidm.com)  
- Keycloak  
- mailcow  
- [Pocket ID](https://pocket-id.org/docs/client-examples/beszel)  
- [VoidAuth](https://voidauth.app/#/OIDC-Guides?id=-beszel)  
- ZITADEL
