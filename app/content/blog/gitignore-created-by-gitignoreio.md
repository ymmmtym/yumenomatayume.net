---
title: ".gitignore は gitignore.io で作成する 📝"
description: ".gitignore を手作業で作るのって大変ですよね。リポジトリ共通である程度統一感を持たせたいと考えていました。"
pubDate: "2025-07-01"
updatedDate: "2026-12-05"
tags: ["git", "gitignore"]
---

`.gitignore` を手作業で作るのって大変ですよね 😅

使っているツールは同じでも、リポジトリごとに若干違っていたりして、ある程度統一感を持たせたいと考えていました 🤔

## gitignore.io とは

https://www.toptal.com/developers/gitignore/

適切な gitignore をレスポンスしてくれるサービスです 🎯

git alias に以下を設定して `git ignore linux,node` などを実行して .gitignore を取得できます：

```bash
git config --global alias.ignore \
'!gi() { curl -sL https://www.toptal.com/developers/gitignore/api/$@ ;}; gi'
```

コメントが詳しく記載されているので、後からでも何を設定したかが分かりやすいです 📋

## グローバル設定

全てのリポジトリ共通で適用するものです 🌍

```bash
git ignore macos,linux,dotenv > ~/.config/git/ignore
```

## リポジトリ設定

リポジトリで使用するツールを設定します 🛠️

```bash
git ignore node > .gitignore
```

## 生成される .gitignore の例

たとえば Node.js と macOS の設定をまとめて生成すると、次のような内容になります。

```bash
git ignore node,macos > .gitignore
```

```gitignore
# Created by https://www.toptal.com/developers/gitignore/api/node,macos
# Edit at https://www.toptal.com/developers/gitignore?templates=node,macos

### Node ###
node_modules/
npm-debug.log*
.env

### macOS ###
.DS_Store
.AppleDouble
.LSOverride
```

生成時点のテンプレートが使われるため、内容はサービス側の更新で変わります。
コミット前に差分を確認しておくと安心です 👀

## グローバル設定とリポジトリ設定の使い分け

- **グローバル設定**（`~/.config/git/ignore`）: OS やエディタなど、どのリポジトリでも除外したいもの
- **リポジトリ設定**（`.gitignore`）: そのリポジトリで使う言語・フレームワーク・ビルド成果物

グローバルに入れすぎると、リポジトリ側で必要なファイルまで無視してしまうことがあります。
まずはリポジトリ設定を優先し、横断的に必要なものだけグローバルへ置くのがおすすめです。

## 使うときの注意

- 生成結果にはコメントが入るため、何を除外しているか後から追いやすい
- 外部サービスに依存するので、オフライン時は既存の `.gitignore` をそのまま使う
- チームで運用する場合は、生成元のテンプレート名を README などに残しておくと揃えやすい
