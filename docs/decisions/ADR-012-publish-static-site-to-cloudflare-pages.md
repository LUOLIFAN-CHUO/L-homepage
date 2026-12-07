# ADR-012: GitHub Actions から Cloudflare Pages に静的サイトを公開する

## Status
Accepted

## Date
2026-12-07

## Context
運営者 1 人が無料枠で運用し、GitHub でソースを公開する。ADR-010 で合意した `main` への push を入口に、検査済みの静的サイトを公開する。公開済み URL の照合に必要な T-03 は訪問者向けのファイルに含めない。

## Decision
- 初回は Cloudflare Pages の無料プランと、同サービスが割り当てる `pages.dev` の HTTPS URL を使う。運営者がこの提案に「可以」と回答した。
- GitHub Actions の標準ランナーで検査・生成し、合格した成果物を Wrangler の Direct Upload で配信する。Pages の現行版と公開コミットの履歴から T-03 を再構成する。
- 現行版の URL を保持する修正を Git に足して切り戻す。読み取りと公開には別のトークンを用いる。実行・復旧の手順は [実行環境設計書](../design/06-infrastructure.md) に定める。

## Alternatives Considered
- GitHub Pages: 同じ GitHub で費用を抑えられる。今回はルート配信と現行の本番デプロイの照会を備えた運営者合意の Pages プロジェクトを使用する。
- Cloudflare Pages の Git 連携: Pages 側でビルドする方法。ADR-010 の CI と同じ成果物を渡し、デプロイ前後で同じジョブが基準と結果を照合できる Direct Upload を選んだ。
- Cloudflare Workers の Static Assets: 新規サイト向けの Cloudflare の推奨。今回の配信は静的ファイルだけで、運営者が Pages の構成を了承している。将来の移行が必要になった時は公開 URL の維持方法と合わせて評価する。

## Consequences
- Pages プロジェクトと GitHub の設定は初回に用意する。運営者の本機で基準を照会できることが、製品の検査とプレビューの前提になる。
- 公開基準のために追加データストアを運用しない。ホストの API が現行版を返さない間は公開を止める。
- 公式資料（2026-12-07 確認）:
  - [Cloudflare Pages Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) と [CI からの Direct Upload](https://developers.cloudflare.com/pages/how-to/use-direct-upload-with-continuous-integration/)
  - [プロジェクトと現行版](https://developers.cloudflare.com/api/resources/pages/subresources/projects/methods/get/)、[デプロイ一覧](https://developers.cloudflare.com/api/resources/pages/subresources/projects/subresources/deployments/methods/list/)、[稼働中の版の扱い](https://developers.cloudflare.com/pages/platform/known-issues/)
  - [Wrangler Pages コマンド](https://developers.cloudflare.com/workers/wrangler/commands/pages/)、[Pages の配信規則](https://developers.cloudflare.com/pages/configuration/serving-pages/)、[Pages の上限](https://developers.cloudflare.com/pages/platform/limits/)
  - [Astro のビルド形式](https://docs.astro.build/en/reference/configuration-reference/#buildformat)
  - [GitHub Actions の同時実行](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency)、[ワークフロージョブ API](https://docs.github.com/en/rest/actions/workflow-jobs#list-jobs-for-a-workflow-run)、[Environment の設定](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments)、[標準ランナーの料金](https://docs.github.com/en/billing/concepts/product-billing/github-actions)
