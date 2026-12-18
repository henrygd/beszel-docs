# WinGetでのアップグレード

このガイドは、WindowsシステムでBeszel AgentをWinGetを使用してインストールした際にアップグレードする方法について説明します。

## WinGetのパス問題

アップグレード時に、バージョン管理されたインストールパスが変更されます。

これが起こると、NSSMサービスは依然として古いパスを指し、アップグレードやサービスの再起動が失敗します。

## アップグレード方法

### 方法1: アップグレードスクリプト

最も簡単な方法は、アップグレードスクリプトを実行することです。

```powershell
& iwr -useb https://get.beszel.dev/upgrade -OutFile "$env:TEMP\upgrade-agent.ps1"; & Powershell -ExecutionPolicy Bypass -File "$env:TEMP\upgrade-agent.ps1"
```

スクリプトは次のことを行います:

- サービスの存在確認
- パッケージマネージャー（ScoopまたはWinGet）を使用してエージェントをアップグレード
- 古い実行ファイルと新しい実行ファイルのパスを比較
- パスが変更された場合、NSSMサービス設定を更新
- 新しいパスでサービスを再起動

### 方法2: 手動アップグレードプロセス

手動で実行したい場合:

1. **パッケージのアップグレード**:

<!-- ```powershell
# WinGetユーザー向け:
winget upgrade --exact --id henrygd.beszel-agent

# Scoopユーザー向け:
scoop update beszel-agent
``` -->

```powershell
winget upgrade --exact --id henrygd.beszel-agent
```

2. **新しい実行ファイルのパスを検索**:

```powershell
# PATHに含まれているか確認:
Get-Command beszel-agent

# または共通の場所を検索:
Get-ChildItem -Path "$env:ProgramFiles\WinGet\Packages\henrygd.beszel-agent*\beszel-agent.exe"
```

3. **NSSMサービスを更新** (管理者権限が必要):

```powershell
# サービスを停止
nssm stop beszel-agent

# アプリケーションパスを更新
nssm set beszel-agent Application "C:\new\path\to\beszel-agent.exe"

# サービスを開始
nssm start beszel-agent
```

## 自動アップグレード

自動アップグレードに使用できるラッパースクリプトがあります。これはGitHubリポジトリの `supplemental/scripts` ディレクトリにあります。

組織のGitHubリポジトリがブロックされている場合は、[取得元](https://get.beszel.dev/upgrade-wrapper) からラッパースクリプトをダウンロードできます。スクリプト内の `raw.githubusercontent.com` URL がブロックされている場合は、`https://get.beszel.dev/upgrade` に変更してください。

### Windowsタスクスケジューラの使用

自動アップグレードをWindowsタスクスケジューラで設定できます:

1. 毎日または毎週実行される新しいタスクを作成
2. 最高権限で実行するよう設定（NSSMに必須）
3. アップグレードスクリプトを実行: `powershell.exe -ExecutionPolicy Bypass -File "C:\path\to\upgrade-agent-wrapper.ps1"`

### グループポリシー（エンタープライズ）

エンタープライズ環境では、アップグレードスクリプトをグループポリシーで展開できます:

1. ネットワーク共有にアップグレードスクリプトを配置
2. スケジュールされたタスクとしてスクリプトを実行するグループポリシーを作成
3. 適切な実行権限を設定

## トラブルシューティング

### アップグレード後にサービスが起動しない

アップグレード後にサービスが起動しない場合:

1. **サービス設定を確認**:

```powershell
nssm get beszel-agent Application
```

またはGUIで:

```powershell
nssm edit beszel-agent
```

2. **パスが存在するか確認**:

```powershell
Test-Path "C:\path\shown\by\previous\command\beszel-agent.exe"
```

3. **正しいパスを検索**:

```powershell
Get-ChildItem -Path "$env:ProgramFiles\WinGet\Packages\henrygd.beszel-agent*\beszel-agent.exe" -Recurse
```

4. **サービスのパスを更新**:

```powershell
nssm set beszel-agent Application "C:\correct\path\to\beszel-agent.exe"
nssm start beszel-agent
```

### 権限エラー

権限エラーが発生した場合:

1. PowerShellを管理者として実行していることを確認
2. NSSMがアクセス可能か確認（PATHに含まれているか、フルパスを指定）
3. beszel-agent実行ファイルがアクセス可能か確認

### パスが見つからない

アップグレード後にエージェント実行ファイルが見つからない場合:

1. **PATH環境変数を更新**:

```powershell
$env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
```

2. **手動で実行ファイルを検索**:

```powershell
Get-ChildItem -Path "$env:ProgramFiles" -Recurse -Name "beszel-agent.exe" -ErrorAction SilentlyContinue
Get-ChildItem -Path "$env:LOCALAPPDATA" -Recurse -Name "beszel-agent.exe" -ErrorAction SilentlyContinue
```

## サポート

アップグレードで問題が続く場合:

- [GitHub Issues](https://github.com/henrygd/beszel/issues) と [Discussions](https://github.com/henrygd/beszel/discussions) で類似問題を確認
- `%ProgramData%\beszel-agent\logs\beszel-agent.log` のサービスログを確認
- `nssm status beszel-agent` でサービス状態を確認
- `nssm edit beszel-agent` でサービス設定を編集
