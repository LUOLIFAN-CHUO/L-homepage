# [![L-ibrary — LUO Lifan の作品集。部屋の模型、タイプライター、チームの記録、ビルのマニュアルの挿絵](assets/readme/hero.webp)](https://l-ibrary.pages.dev/)

**[作品一覧](https://l-ibrary.pages.dev/library/)** · [履歴と資格](https://l-ibrary.pages.dev/about/) · [English](https://l-ibrary.pages.dev/en/) · [中文](https://l-ibrary.pages.dev/zh/)

L-ibrary は、フルスタックエンジニア LUO Lifan のポートフォリオです。日本語・英語・中国語で、開発を担当した部分と実際の操作画面を紹介しています。

## ソファを置いても、通れる？

[![L-home の間取り図。部屋の入口からバルコニーまで、家具の間を通る経路を緑の破線で表示](src/content/projects/l-home/plan.webp)](https://l-ibrary.pages.dev/library/l-home/)

**部屋の入口からバルコニーまで、幅 70 cm で通れます。** カーテンを開け、収納扉を閉めた例です。**L-home** では、間取り図で家具を動かして通れるかを確かめ、同じ部屋を 3D で見渡せます。

[**L-home を試す ↗**](https://luolifan-chuo.github.io/L-home/) · [編集画面と 3D 表示を見る](https://l-ibrary.pages.dev/library/l-home/?slide=2)

## ほかの作品

- **[L-iving](https://l-ibrary.pages.dev/library/l-iving/)**　部屋の写真の「＋」から商品を選べる、架空のインテリアショップです。[店を見てまわる ↗](https://luolifan-chuo.github.io/mello-home/)
- **[L-Kabu](https://l-ibrary.pages.dev/library/l-kabu/)**　個人投資家の声を銘柄ごとに見渡すヒートマップの設計案です。数字と発言は架空です。[ヒートマップを開く ↗](https://luolifan-chuo.github.io/market-atlas-demo/)
- **[L-LMap](https://l-ibrary.pages.dev/library/l-lmap/)**　54 の AI モデルを、得点と料金で見比べるダッシュボードです。[グラフを動かす ↗](https://luolifan-chuo.github.io/model-atlas/)
- **[Resident Portal](https://l-ibrary.pages.dev/library/resident-portal/)**　オフィスビルのテナントの質問に、マニュアルを引用して答える AI チャットです。緊急時は回答の生成を待たずに連絡先を表示します。
- **[L-GitTok](https://l-ibrary.pages.dev/library/l-github-trending-ja/)**　毎朝、GitHub Trending の上位（最大 30 件）の説明と README の冒頭を三言語で読めるようにします。[カードをめくって読む ↗](https://github-trending-preview.a72228937.workers.dev/)
- **[Team Memory](https://l-ibrary.pages.dev/library/team-memory/)**　個人の AI にたまった開発の経緯や判断の背景を、チームで共有できる知識に変える社内ツールです。
- **[AI News Bot](https://l-ibrary.pages.dev/library/ai-news-bot/)**　既存の社内ニュース Bot に、Slack の投稿から図解と出典を読める Web 版を追加しました。

Team Memory、AI News Bot、Resident Portal のアプリとソースコードは非公開です。作品ページで図や画面例を見られます。

## サイトを手元で開く

このサイトは Astro で Markdown の原稿から三言語の静的ページを生成し、Cloudflare Pages で配信します。

```sh
nvm use
npm ci
npm run preview -- --local
```

[ローカルプレビュー](http://127.0.0.1:4321/) を開きます。公開先の設定は不要です。現在の Git コミットを基準に原稿を検査し、一時ファイルから配信します。公開用の `dist/` は更新しません。

- ポートを変える場合は `npm run preview -- --local --port 4322` を使います。
- 編集後は Ctrl+C で終了し、もう一度起動します。
- [L-home の詳細](http://127.0.0.1:4321/library/l-home/) からは、ローカルでも GitHub Pages の公開版が開きます。

## 作品と履歴を更新する

[テンプレート](templates/project.md) を `src/content/projects/<slug>/index.md` にコピーし、画像を同じフォルダに置きます。要点は各言語で 2〜3 件、件数は三言語でそろえます。各要点に見出しを付け、1 文で説明します。2 件目の文は、大きく見せる作品の説明に使います。公開後は slug、保存先、三言語の URL を維持します。

先頭に大きく見せる作品とその順番は、[model.ts](src/content/model.ts) の `featured` で決めます。ほかの作品は、新しい順に小さなカードで続きます。

<details>
<summary>表紙・スクリーンショット・公開範囲の設定</summary>

- [L-home の原稿](src/content/projects/l-home/index.md) のように、`screenshot` に表紙、`gallery` に実画面と三言語のラベル・説明を指定できます。スマホ画像は `screenshot.mobileSrc`、公開版の URL は `liveUrl` に指定します。
- `cardLabel` には担当範囲を書きます。共通の文字列か、`{ ja: 個人開発, en: Solo project, zh: 个人开发 }` のように指定します。
- アプリやソースが非公開の作品も `projects` に置き、詳細の冒頭で公開範囲を伝えます。
- [過去の作品](src/content/projects/l-homepage/index.md) のように `unlisted: true` を指定すると、詳細ページを残してトップと一覧から外せます。URL を知っている人は引き続き閲覧できます。
- 一覧だけに載せる作品は `src/content/archives/<slug>/` に置きます。カードは末尾に並び、詳細ページやリンクは作りません。

</details>

<details>
<summary>履歴・資格と作品の関連付け</summary>

[profile.md](src/content/profile.md) の `history` と `credentials` を三言語で更新します。履歴の `project` に作品の slug を指定すると、同じ言語の詳細ページへリンクします。資格の画像は `public/credentials/` に置きます。

外部リンク名の `links.platforms[].label` は `cardLabel` と同じ書式です。更新後にリンク先と画像を確認します。

</details>

## テストと公開

```sh
npm run test:unit
npm run test:integration
```

<details>
<summary>Cloudflare Pages と GitHub Actions の初期設定</summary>

Cloudflare Pages に本番ブランチを `main` とする Direct Upload プロジェクトを作ります。GitHub の `production` Environment は `main` 専用にします。

**Environment variables**

- `CLOUDFLARE_ACCOUNT_ID` — Cloudflare アカウント ID
- `CF_PAGES_PROJECT_NAME` — Pages のプロジェクト名
- `CF_PAGES_PROJECT_ID` — Pages API が返すプロジェクト ID
- `CF_PAGES_HOSTNAME` — Pages API の `subdomain`（ホスト名のみ）

**Environment secrets**

- `CF_PAGES_READ_TOKEN` — 対象アカウントの Cloudflare Pages Read 権限を持つ `l-ibrary-read`
- `CF_PAGES_DEPLOY_TOKEN` — 同じアカウントの Pages Edit 権限を持つ `l-ibrary-deploy`。公開時に Wrangler の `CLOUDFLARE_API_TOKEN` に渡します。

手元の `.local/deployment.env` または環境変数には、上の 4 変数と `CF_PAGES_READ_TOKEN` だけを設定します。

</details>

公開先を設定すると、現在の公開版と照合して内容を確認できます。

```sh
npm run content:check
npm run preview
```

確認後に `main` へ push すると、[GitHub Actions](https://github.com/LUOLIFAN-CHUO/L-homepage/actions) がテストとビルドを実行し、合格した版を公開します。公開結果は各実行のログで確認できます。

[公開失敗時の確認と切り戻し](docs/design/06-infrastructure.md#5-ビルドと公開) · [実装仕様](SPEC.md) · [設計・検証の索引](docs/design/README.md)
