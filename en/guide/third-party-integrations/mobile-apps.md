# Mobile Applications

Unofficial mobile clients for Beszel are maintained by third parties. You need a working Beszel instance accessible from your device (e.g. over the internet or local network) to use them.

## Beszel Companion (iOS)

**Beszel Companion** is an unofficial native iOS client for Beszel.

- **GitHub:** [Loriage/Beszel-Swift-App](https://github.com/Loriage/Beszel-Swift-App)
- **App Store:** [Beszel on the App Store](https://apps.apple.com/us/app/beszel/id6747600765)

### Features

- **Custom dashboard** — Pin favorite charts to a home screen with search and sorting.
- **System stats** — Charts for nearly all Beszel metrics: CPU, memory, swap, disk, network, temperatures, GPU, and more.
- **Container stats** — CPU, memory, and network usage, plus logs and details.
- **Interactive charts** — Time range filtering (last hour, 24h, 7 days, etc.).
- **Alerts & notifications** — View active alerts and receive push notifications when a system goes down or triggers a threshold (CPU, memory, temperature, GPU, and more).
- **Multi-instance support** — Manage multiple Beszel hubs in one app.
- **Widgets** — Home & Lock screen widgets.
- **Secure connections** — SSO / OAuth, mTLS with client certificates, 2FA, and Keychain credential storage. Add `beszel-companion://redirect` to your SSO provider's redirect URIs.
- **Polished experience** — Face ID / passcode lock and theme support.
- **Localization** — English, French, and Polish. [Contribute on Crowdin](https://crowdin.com/project/beszel-swift-app).

### Installation

- Install from the [App Store](https://apps.apple.com/us/app/beszel/id6747600765), or
- Sideload the `.ipa` from [releases](https://github.com/Loriage/Beszel-Swift-App/releases).
  ::: tip
  Home Screen widgets do not work when the app is installed by sideloading the `.ipa`. For full functionality, use the App Store version.
  :::

## Beszel Mobile (Android & iOS)

**Beszel Mobile** is a cross-platform client for Beszel (Flutter), available on Android and iOS.

- **GitHub:** [bayroqdor/beszel-android](https://github.com/bayroqdor/beszel-android)

### Features

- **Dashboard** — View servers at a glance with real-time status, CPU, memory, and disk usage.
- **Detailed monitoring** — Task-manager style view, per-core CPU, and network traffic (upload/download) for all interfaces.
- **Security** — PIN protection and biometric unlock (fingerprint or Face ID).
- **History** — Interactive charts for CPU, RAM, disk, and network usage (e.g. up to 24h depending on server).
- **Multi-OS** — Optimized for Android and iOS (iOS 14+).
- **TrollStore** — Unsigned IPA builds for TrollStore users.

### Installation

**Android:** Download the latest APK from [Releases](https://github.com/bayroqdor/beszel-android/releases).
**iOS:**

- **TrollStore:** Download the `Beszel.ipa` from Releases and install via TrollStore.
- **Standard:** Sign and install the app yourself using AltStore, Sideloadly, or a developer account (see the [project README](https://github.com/bayroqdor/beszel-android?tab=readme-ov-file) for build instructions).

## Homelab Dashboard (Android & iOS)

**Homelab Dashboard** is a native dual-platform app for managing your homelab, with Beszel integration alongside Portainer, Pi-hole, and Gitea.

- **GitHub:** [JohnnWi/homelab-project](https://github.com/JohnnWi/homelab-project)

### Features

- **Beszel monitoring** — CPU, memory, and disk usage across all connected nodes.
- **Multi-service** — Unified dashboard for Portainer, Pi-hole, Gitea, and Beszel.
- **Native UI** — iOS (Swift 6 + SwiftUI) and Android (Kotlin + Jetpack Compose).
- **Localization** — English, Italian, French, Spanish, and German.

### Installation

**iOS:** Build from source via Xcode 16.0+ (open `HomelabSwift/Homelab.xcodeproj`).
**Android:** Download the APK from [Releases](https://github.com/JohnnWi/homelab-project/releases) or build via Android Studio.

## Beszel Monitor (Android)

**Beszel Monitor** is a native Android client for Beszel (Kotlin + Jetpack Compose), free and open source (GPL-3.0).

- **GitHub:** [MatthieuTinnes/BeszelServerMonitor](https://github.com/MatthieuTinnes/BeszelServerMonitor)

### Features

- **Dashboard** — All systems at a glance, sorted by urgency.
- **System stats** — Charts for CPU, memory, disks, network, temperatures, GPU, and more.
- **Containers** — Docker and Podman containers with logs and details.
- **Disks & services** — S.M.A.R.T. health and systemd services.
- **Alerts & notifications** — View and edit alert rules, get notified when a system goes down (via periodic background checks).
- **Sign-in** — Email and password only (no SSO / OAuth or 2FA), with optional biometric sign-in on Android 10+.
- **Privacy** — Talks only to your hub.
- **Localization** — English and French.

### Installation

**Android (8.0+):** Download the signed APK from [Releases](https://github.com/MatthieuTinnes/BeszelServerMonitor/releases), or add the repository to [Obtainium](https://github.com/ImranR98/Obtainium) to get updates.

## Summary

| App               | Platform     | Source / Store                                                                                                         |
| ----------------- | ------------ | ---------------------------------------------------------------------------------------------------------------------- |
| Beszel Companion  | iOS          | [App Store](https://apps.apple.com/us/app/beszel/id6747600765) · [GitHub](https://github.com/Loriage/Beszel-Swift-App) |
| Beszel Mobile     | Android, iOS | [GitHub](https://github.com/bayroqdor/beszel-android) (APK / IPA in Releases)                                          |
| Beszel Monitor    | Android      | [GitHub](https://github.com/MatthieuTinnes/BeszelServerMonitor) (APK in Releases / Obtainium)                          |
| Homelab Dashboard | Android, iOS | [GitHub](https://github.com/JohnnWi/homelab-project) (APK / build from source)                                         |

These projects are not affiliated with the official Beszel project. For issues and feature requests, use the respective GitHub repositories.
