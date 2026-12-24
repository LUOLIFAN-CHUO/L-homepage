# ADR-022: 実画面を出せない作品は、絵と短い文で見せる

## Status
Accepted

## Date
2026-12-23

## Context
Team Memory は OSS の Hindsight を改修した社内ツールで、公開できる実画面がない。面接でこのページを開き、何に困り、なぜそう設計し、どこを本人が変えたかを説明できるようにしたい。中心に置くのは OSS の紹介ではなく、必要になった理由である（本人の判断）。同じリポジトリで開発していても、それぞれが AI と話すうちに前提がずれ、ドキュメントも時間がたつと今の状況と合わなくなる。画面の代わりに架空の管理画面を作ると、実物と誤解される。

最初は、箱と矢印の図、5 つの手順を操作する例、長めの解説で作った。本人が見て、文字が多くて読みにくいと判断した。

## Decision
- 任意の `figures` がある作品は、詳細で実画面の代わりに専用の図解を表示する。値は決まった名前だけを受け付け、名前ごとに部品を 1 つ持つ。最初の値は `team-memory`。`gallery` とは併用しない。非公開のソースへのリンク（`projectUrl`）は省略できる。
- 絵と短い文で見せる。1 つの絵に付ける文は 1〜2 文にし、詳しいことは面接で話す。絵は表紙と同じ紙、ノート、台帳、朱色の糸で描く。● は最初の前提、▲ と ■ は A さんと B さんがそれぞれ知ったこと、点線は古い情報を表す。
- ページは理由から始める。同じリポジトリと同じドキュメントから 2 人の前提が分かれ、整理してチームの記憶にそろうまでを 4 枚で示す。本人が改修した 3 枚目だけ、番号と見出しを朱色にする。
- Hindsight は「担当したこと」の文と、リポジトリへのリンクだけで扱う。構成図には名前を出さず、「ローカル構成」とだけ題する。面接で図を開いたとき、OSS の説明から始めずに済ませるため（本人の判断）。図の部品はどれも土台の OSS のもので、本人の改修ではない。図だけではそれが分からないので、リンクは土台の OSS だと書いた文の隣に置く。
- 改修は今も修正中で、効果はまだ検証していない。担当の文のすぐ後にそう書き、完成したとは書かない。
- 構成図は Archify で作った 1 ファイルの HTML とし、言語ごとに `public/diagrams/` に置く。同じタブで開き、右上のボタンで詳細の元の位置に戻る。構成図は OS の設定で暗い配色になるため、`?theme=light` を付けてサイトに合わせる。図には、社内の名前、個人のパス、認証の説明を入れない。接続先は `localhost` だけを書く（ポートは Hindsight が公開している既定値）。
- 更新の例は、同じ質問への更新前と更新後の答えを並べ、架空の例であることを最初に示す。例には、コードを読むだけでは分からないこと（試してやめた方法）を使う。今の実装を答える例では、AI にコードを読ませれば足りるように見えるため。新しさと根拠の種類のどちらを優先するかは、このページでは扱わない。
- 詳細の先頭には、一覧と同じ一言を改行ごと表示し、何のツールかを 1 文で続ける。一言がこの作品の解く問題そのものなので、ほかの詳細より大きくする。ページの説明（`meta description`）にも同じ 2 つを使う。
- 構想（食い違いの Slack への通知）と今後の課題は、担当や更新の例に混ぜず別の区画に置く。最初の段落で、まだ実装していないこと、まだ解決していないことを示す。通知の見本にも架空の例だと添える。
- 絵に付ける日本語と中国語の文は、折り返してよい位置を「|」で決める（`Phrases.astro`）。文節で折り返す CSS（`auto-phrase`）だけでは、WebKit で単語の途中から折り返したため。
- 一覧の主リンクは、実画面がある作品だけ「詳細と画面を見る」とし、図解の作品は「プロジェクトの詳細を見る」とする。
- Team Memory を先頭に置くため、同じ日に登録した L-nisa の並び順用の日付を 2026-12-22 にした。日付は画面に出ない。

## Consequences
絵は作品ごとに描くため、実画面を並べるより手間がかかる。設計が変わったら、本文（`src/content/projects/team-memory/index.md`）、絵に付ける文（`src/site/team-memory.ts`）、必要なら絵（`src/site/memory-pictures.ts`）を直す。このページのためのスクリプトは要らない。

構成図を直すときは `docs/design/diagrams/team-memory-<言語>.json` を書き換え、Archify の `finalize architecture <json> <html> --quality showcase` で作り直して `public/diagrams/` に置く。詳細に出す縮小画像（1080×479 の WebP）も、同じ図から凡例を除いて作り直す。HTML は 1 つ約 1.2 MB あり、リンクを開いたときだけ読み込む。

構成図のページにはページを切り替える演出が無く、そのまま移ると移った先で失敗が記録される。そのため `src/site/motion.ts` で、移る前に演出を取りやめる。

## References
- [Hindsight](https://github.com/hindsightai/hindsight)（`vectorize-io/hindsight` から移転）
- [Astro: set:html](https://docs.astro.build/en/reference/directives-reference/#sethtml)
- [Astro: スタイルの適用範囲と `:global()`](https://docs.astro.build/en/guides/styling/)
- [MDN: Subgrid](https://developer.mozilla.org/en-US/docs/Web/CSS/CSS_grid_layout/Subgrid)
- [MDN: ViewTransition.ready](https://developer.mozilla.org/en-US/docs/Web/API/ViewTransition/ready)
- [MDN: ViewTransition.skipTransition()](https://developer.mozilla.org/en-US/docs/Web/API/ViewTransition/skipTransition)
