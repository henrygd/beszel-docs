# 通知

Beszel の通知は [Shoutrrr](https://github.com/containrrr/shoutrrr) URL スキーマを使用して定義されます。

Shoutrrr は Go ライブラリで、元々は [Watchtower](https://github.com/containrrr/watchtower) での使用を目的として開発されました。フォーク版の [nicholas-fedor/shoutrrr](https://github.com/nicholas-fedor/shoutrrr) を使用しています。このドキュメントはそこから適応されています。

URL は設定 (**Settings** > **Notifications**) で設定します。アラートはシステムテーブルで有効にします。

## サービス概要

サービスをクリックすると、より詳細な説明が表示されます。

<div style="white-space: nowrap;">

| サービス | フォーマット |
| -------- | ---------------------------------------------------------------------------------------------------------------------------- |
| [Generic](./generic.md) | generic://example.com?template=json |
| [Bark](./bark.md) | bark://**`devicekey`**@**`host`** |
| [Discord](./discord.md) | discord://**`token`**@**`id`** |
| [Gotify](./gotify.md) | gotify://**`gotify-host`**/**`token`** |
| [Google Chat](./googlechat.md) | googlechat://chat.googleapis.com/v1/spaces/`FOO`/messages?key=`bar`&token=`baz` |
| [IFTTT](./ifttt.md) | ifttt://**`key`**/?events=**`event1`**[,**`event2`**,...]&value1=**`value1`**&value2=**`value2`**&value3=**`value3`** |
| [Join](./join.md) | join://shoutrrr:***@join/?devices=**`device1`**[,**`device2`**, ...][&icon=**`icon`**] |
| [Lark](./lark.md) | lark://**`host`**/**`token`**?secret=**`secret`** |
| [Mattermost](./mattermost.md) | mattermost://[**`username`**@]**`mattermost-host`**/**`token`**⟨/**`channel`**] |
| [Matrix](./matrix.md) | matrix://**`username`**:***@**`host`**:**`port`**/[?rooms=**`!roomID1`**[,**`roomAlias2`**]] |
| [MQTT](./mqtt.md) | mqtts://[**`username`**[:***@]**`host`**[:**`port`**]/**`topic`** |
| [Ntfy](./ntfy.md) | ntfy://:***@**`host`**/**`topic`** |
| [OpsGenie](./opsgenie.md) | opsgenie://**`host`**/token?responders=**`responder1`**[,**`responder2`**] |
| [Pushbullet](./pushbullet.md) | pushbullet://**`api-token`**⟨/**`device`**/#**`channel`**/**`email`**] |
| [Pushover](./pushover.md) | pushover://shoutrrr:***@**`userKey`**/?devices=**`device1`**[,**`device2`**, ...] |
| [Rocketchat](./rocketchat.md) | rocketchat://[**`username`**@]**`rocketchat-host`**/**`token`**⟨/**`channel`&#124;`@recipient`**] |
| [Signal](./signal.md) | signal://[**`user`**[:***@]**`host`**[:**`port`**]/**`source_phone`**/**`recipient1`**[,**`recipient2`**,...] |
| [Signalgrid](./signalgrid.md) | signalgrid://**`clientKey`**@**`channel`** |
| [Slack](./slack.md) | slack://[**`botname`**@]**`token-a`**/**`token-b`**/**`token-c`** |
| [Teams](./teams.md) | teams://**`group`**@**`tenant`**/**`altId`**/**`groupOwner`**/**`extraId`**?**`host`**=**`organization`**.webhook.office.com |
| [Telegram](./telegram.md) | telegram://**`token`**@telegram?chats=**`@channel-1`**[,**`chat-id-1`**,...] |
| [Twilio](./twilio.md) | twilio://**`accountSID`**:***@**`fromNumber`**/**`toNumber`** |
| [WeCom](./wecom.md) | wecom://**`key`** |
| [Zulip Chat](./zulip.md) | zulip://**`bot-mail`**:***@**`zulip-domain`**/?stream=**`name-or-id`**&topic=**`name`** |

</div>
