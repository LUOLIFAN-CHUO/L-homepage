# ADR-010: テンプレートで内容を整え、main への push で公開し、本機では生成後にプレビューする

## Status
Accepted

## Date
2026-12-07

## Context
L3 コマンド体系では F-10 の内容検査・公開と F-11 の本機プレビューの入口を決める必要がある。管理画面と製品内の翻訳は作らず、本人が中国語の要点を用意し手元の AI で三語を整える前提がある（ADR-005 / ADR-006）。不合格な内容は公開せず、プレビューと公開で同じ検査を行う必要がある。

本人に、内容の準備方法、公開の入口、プレビューの更新方法を具体的な推薦付きで示し、本人が「都按推荐」と答えた。

## Decision
- 内容はテンプレートを再利用し、手元の AI と本人が整える。空の項目を作る独自のコマンドは追加しない。
- 本人の main への push を契機に、CI がそのコミットを検査・生成し、合格した全サイトを公開する。Git の送信成功を公開成功とは扱わない。
- `npm run content:check` は内容だけ、`npm run build` は内容とコードを検査して本番生成、`npm run preview` は同じ生成を経て loopback だけで配信する入口とする。
- プレビューは自動更新しない。内容を直したら終了して再実行する。公開内容の検査を迂回するプレビューは提供しない。
- 日常の追加・修正・能力の紹介の更新は同じ検査・プレビュー・push の手順にそろえる。公開先の選択は実行環境段のまま維持する。

## Alternatives Considered

### 新規項目を生成する独自コマンド
- Pros: 空の欄をコマンドで作れる
- Cons: 本人の要点と三語の文章は別に用意する必要があり、テンプレートと AI の手順に入口が増える
- Rejected: 本人がテンプレートの推薦を選んだ

### 本機から別の公開コマンドで転送
- Pros: 手元の成果物を直接送れる
- Cons: ソースの保存と公開が別の操作になり、公開権限・実行環境を本機にも用意する必要がある
- Rejected: 本人が main への push を入口とする推薦を選んだ

### 保存するたびにプレビューを自動更新
- Pros: 編集結果をすぐ見られる
- Cons: 検査と本番生成が終わったスナップショットかどうかを区別する処理が増える
- Rejected: 本人が生成後に確認し、変更後は再実行する推薦を選んだ

## Consequences
- CI は本機の成果物を受け取らず、push されたコミットから検査と生成を再実行する。
- 公開済みの識別と URL を保護する比較基準、CI の権限、版の切替と失敗時の結果照会を後続のデータモデル・実行環境の段で実体に結び付ける。
- 現時点の成果物は 04-commands.md。npm scripts、CI、自動公開はまだ実装していない。
- 公式資料（2026-12-07 確認）:
  - https://docs.astro.build/en/reference/cli-reference/
  - https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#push
  - https://docs.npmjs.com/cli/v10/commands/npm-run-script/
  - https://git-scm.com/docs/git-push
