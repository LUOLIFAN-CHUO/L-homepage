# L-ibrary

LUO Lifan の個人サイト。日本語・英語・中国語で、作ったプロジェクトと、履歴と資格を紹介します。

- [サイト](https://l-ibrary.pages.dev/)
- [実装仕様](SPEC.md)
- [設計・検証の索引](docs/design/README.md)

## 本機で確認する

```sh
nvm use
npm ci
npm run test:unit
npm run test:integration
```

`npm run preview -- --local` で本機だけの一時プレビューを起動できます。[L-home の詳細](http://127.0.0.1:4321/library/l-home/) からは本機でも [GitHub Pages の公開版](https://luolifan-chuo.github.io/L-home/) が開きます。公開先の設定は不要です。HEAD を基準に検査し、一時ファイルだけを配信します。公開用の `dist/` は更新しません。

公開用の内容を変更したときは、下記の公開先設定を用意してから確認します。

```sh
npm run content:check
npm run preview
```

プレビューは `http://127.0.0.1:4321/` です。ポートを変えるときは `npm run preview -- --port 4322` を使います。編集後は Ctrl+C で終了してから再実行します。

## 内容を変更する

- プロジェクトは [テンプレート](templates/project.md) から `src/content/projects/<slug>/index.md` を作り、同じフォルダにスクリーンショットを置きます。
- 各言語に要点（見出しと 1 文）を 2〜3 個書きます。個数は三語でそろえます。ポートフォリオでは新しい 2 件が大きな展示になり、3 件目からは小さなカードで並びます。スマホ画面の画像（`screenshot.mobileSrc`）と、動いている実物の URL（`liveUrl`）は任意です。
- 挿絵を表紙にする作品は [L-home](src/content/projects/l-home/index.md) を参照してください。`gallery` に実画面の画像と三語のラベル・説明を並べ、`screenshot` に表紙を置きます。
- [AI News Bot](src/content/projects/ai-news-bot/index.md) や [Resident Portal](src/content/projects/resident-portal/index.md) のように、アプリやソースを公開せずに実画面を紹介する作品も `projects` に置きます。公開範囲は詳細の導入で伝えます。
- 展示・カード・挿絵つき作品の署名に出す担当範囲は `cardLabel` で指定します。履歴ページの外部リンク名（`links.platforms[].label`）と同じく、共通の文字列か、`{ ja: 個人開発, en: Solo project, zh: 个人开发 }` のように三語で書けます。
- 過去の詳細 URL を保ったまま入口と一覧から外すときは、[L-homepage](src/content/projects/l-homepage/index.md) のように `unlisted: true` を指定します。URL を知っていれば引き続き閲覧できます。
- 一覧での紹介だけの作品は `src/content/archives/<slug>/` に置きます。小さなカードの末尾に並び、詳細ページとリンクは作りません。
- 履歴と資格は [profile.md](src/content/profile.md) の `history` と `credentials` を編集します。三語の内容をそろえ、外部リンクと画像を確認します。資格の画像は `public/credentials/` に置きます。
- 公開後は、プロジェクトの slug、保存先、三語の URL を保ちます。

## 公開先を設定する

Cloudflare Pages に本番ブランチ `main` の Direct Upload プロジェクトを作ります。GitHub の `production` Environment を `main` 専用にし、次の変数と secret を設定します。

| 種別 | 名前 | 用途 |
|---|---|---|
| Environment variable | `CLOUDFLARE_ACCOUNT_ID` | Cloudflare アカウント ID |
| Environment variable | `CF_PAGES_PROJECT_NAME` | Pages のプロジェクト名 |
| Environment variable | `CF_PAGES_PROJECT_ID` | Pages API が返すプロジェクト ID |
| Environment variable | `CF_PAGES_HOSTNAME` | Pages API の `subdomain`。ホスト名のみ |
| Environment secret | `CF_PAGES_READ_TOKEN` | 対象アカウントの Cloudflare Pages Read 権限 |
| Environment secret | `CF_PAGES_DEPLOY_TOKEN` | 対象アカウントの Cloudflare Pages Edit 権限 |

Cloudflare 側のトークン名は読み取り用を `l-ibrary-read`、公開用を `l-ibrary-deploy` とします。公開ステップで `CF_PAGES_DEPLOY_TOKEN` を Wrangler の `CLOUDFLARE_API_TOKEN` に渡します。

本機の `.local/deployment.env` には同じ四つの変数と `CF_PAGES_READ_TOKEN` だけを設定します。環境変数の設定を直接使うこともできます。

内容を確認して `main` に push すると、[GitHub Actions](https://github.com/LUOLIFAN-CHUO/L-homepage/actions) が合格した版を公開します。公開の結果はその実行から確認できます。失敗・成否不明・切り戻しの手順は [実行環境設計書](docs/design/06-infrastructure.md#5-ビルドと公開) を参照してください。
