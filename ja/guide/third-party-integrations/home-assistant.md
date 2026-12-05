# Home Assistant エージェント

Home Assistant アドオンは第三者によって管理されています。現在、以下のオプションがあります:

- `Obamium69/hassio-beszel_agent` ([GitHub](https://github.com/Obamium69/hassio-beszel_agent))
- `matthewhadley/homeassistant-beszel-agent` ([GitHub](https://github.com/matthewhadley/homeassistant-beszel-agent))
- `vineetchoudhary/home-assistant-beszel-agent` (with S.M.A.R.T. Monitoring) ([GitHub](https://github.com/vineetchoudhary/home-assistant-beszel-agent))

## リポジトリを Home Assistant に追加

1. Home Assistant インスタンスにログインし、"Add-ons" に移動します。

<a href="/image/hass/open-addons.png" target="_blank" style="display: block; margin: 1em 0">
   <img src="/image/hass/open-addons.png" height="411" width="1651" alt="Agent add-on visible in Home Assistant" />
</a>

2. "ADD-ON STORE" をクリックし、三点リーダーを選択して "Repositories" を選びます。

<div style="display: flex; flex-wrap: wrap; gap: 0.7em; margin: 1em 0 1.2em;">
   <a href="/image/hass/open-addonsstore.png" target="_blank">
      <img src="/image/hass/open-addonsstore.png" height="700" width="1099" alt="Agent add-on visible in Home Assistant" />
   </a>
   <a href="/image/hass/add-repo.png" target="_blank">
      <img src="/image/hass/add-repo.png" height="866" width="1121" alt="Agent add-on visible in Home Assistant" />
   </a>
</div>

3. 以下のいずれかのリポジトリを追加します:

- `https://github.com/Obamium69/hassio-beszel_agent`
- `https://github.com/matthewhadley/homeassistant-beszel-agent`
- `https://github.com/vineetchoudhary/home-assistant-beszel-agent`

## アドオンの設定

1. アドオンはアドオンストアに表示されるはずです。クリックして "Install" を押します。

<a href="/image/hass/homeassistant-addon.png" target="_blank">
   <img src="/image/hass/homeassistant-addon.png" height="146" width="554" alt="Agent add-on visible in Home Assistant" />
</a>

2. アドオンがインストールされました。現在インストールされているアドオンの概要に戻り、エージェントアドオンを開いて "Configuration" タブに切り替えます。
3. [これらの](../getting-started.md#_3-最初のシステムの設定) 手順に従ってエージェントを設定し、公開キーをコピーします。
4. Home Assistant に戻り、公開キーを入力フィールドに貼り付けて "SAVE" を押します。
5. アドオンを開始します。
