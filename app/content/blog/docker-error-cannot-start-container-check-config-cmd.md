---
title: "コンテナが Error: Cannot Start Container で起動できない時に確認すること 🐳"
description: "コンテナのコマンドが存在しないときは docker inspect コマンドで設定を見てみましょう。原因パターンと確認手順、対処法をまとめました。"
pubDate: "2025-05-08"
updatedDate: "2026-12-05"
tags: ["container", "docker"]
---

コンテナが `Error: Cannot Start Container` で起動しないとき、原因がイメージ側にあるのか、
実行時の指定にあるのかが分かりにくいことがあります。まずは `docker inspect` で
`Config.Cmd` と `Config.Entrypoint` を確認するのが近道です 🔍

## 対象読者

- `docker run` や Compose でコンテナが起動せず、ログも出ない人
- イメージの `CMD` / `ENTRYPOINT` の違いを整理したい人

## この記事で分かること

- `Cannot Start Container` が起きる代表的な原因
- `docker inspect` で実行コマンドを確認する手順
- イメージ側と実行時オプションのどちらを直すかの判断

## 発生環境

- OS: macOS（Docker Desktop）
- 確認したイメージ: `busybox:latest`
- 確認日: 2025-05-08

## よくある原因

1. **イメージに含まれないコマンドを指定している**: typo、パス違い、別タグでコマンドが変わった
2. **Entrypoint と Cmd の組み合わせ**: Entrypoint が固定されているのに Cmd だけを変えている
3. **実行権限や改行コード**: マウントしたスクリプトに実行権限がない、CRLF になっている
4. **アーキテクチャの不一致**: Apple Silicon で amd64 専用イメージを動かしている

## 確認手順

`docker inspect` の `Config.Cmd` と `Config.Entrypoint` を見ます。

```bash
docker inspect --format '{{json .Config.Entrypoint}}' busybox:latest
docker inspect --format '{{json .Config.Cmd}}' busybox:latest
```

`busybox:latest` では、Entrypoint は未設定で Cmd は `["sh"]` になっています。

```json
null
["sh"]
```

`docker run` でコマンドを上書きした場合は、そのコマンドが実際にイメージ内に存在するかを確認します。

```bash
docker run --rm --entrypoint sh busybox:latest -c 'command -v my-command'
```

## 対処

- コマンド名とパスをイメージ内で確認する（`command -v` や `ls`）
- Entrypoint を一時的に外して切り分ける

  ```bash
  docker run --rm --entrypoint sh IMAGE
  ```

- イメージのタグを固定し、意図しない更新を避ける
- マウントしたスクリプトは実行権限と改行コードを確認する

  ```bash
  chmod +x ./entrypoint.sh
  file ./entrypoint.sh
  ```

## 結果

今回のケースでは、`Config.Cmd` にイメージへ含まれていないコマンドが指定されていたことが原因でした。
イメージ側のコマンドを確認し、実行時の `command` を実在するものに変更したところ起動しました ✅

`Cannot Start Container` はアプリケーションのログが出る前のエラーなので、まずは実行コマンドの設定を見ると
切り分けが早くなります。
