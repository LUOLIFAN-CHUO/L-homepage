# ADR-019: L-home の表紙と実画面を分け、デモを本機だけで開く

## Status
Accepted

## Date
2026-12-14

## Context
L-home の部屋の拡大画像では、家具を動かして配置を試せることが一覧から伝わりにくかった。本人が選んだのは、ソファの移動先を朱色の破線で描いた銅版画風の表紙と、開いた先で実画面を切り替える構成。面接では手元のアプリを画面共有する。

## Decision
- ADR-014、ADR-015 の展示に挿絵の形式を加える。任意の `gallery` がある作品では `screenshot` は一覧の表紙になる。詳細では実画面を登録順に切り替え、スクリプトが動かない場合は全てを縦に並べる。非公開のソースへのリンクは省略できる。
- `npm run preview -- --local` は HEAD にある項目の識別を確認し、内容検査と型検査を経て一時領域だけに生成する。L-home があれば隣のプロジェクトの単一ファイル `../L-home/dist/L-home.html` をそこへコピーし、詳細にリンクを置く。パスは Markdown で指定できない。
- 通常のプレビューと公開用ビルドは引き続き Cloudflare の公開基準を確認する。デモ本体とそのリンクはどちらにも入れない。

## Consequences
本機モードでは公開済みの版との照合を保証しない。アプリを更新したらプレビューを再起動する。デモの保存先はブラウザのプレビューのオリジンで、ファイルを直接開いたときの保存内容とは別になる。

## 追記（2026-12-14）
日本語・中国語で操作できる [L-home](https://luolifan-chuo.github.io/L-home/) を GitHub Pages で別途公開した。公開版の展示と詳細には既存の `liveUrl` を使う。間取りのモデルと概算寸法は表示するが、元の図面は公開しない。本機モードの詳細では引き続きローカルデモを優先する。

## 追記（2026-12-21）
面接で公開版と同じ画面を確認できるよう、L-home の `liveUrl` があれば本機モードでも公開版を開く。隣のリポジトリから HTML をコピーするのは公開先が未設定の場合に限る。

## References
- [Astro のクライアントスクリプト](https://docs.astro.build/en/guides/client-side-scripts/)
- [Sharp の WebP 出力](https://sharp.pixelplumbing.com/api-output/#webp)
- [Node.js のファイルコピー](https://nodejs.org/api/fs.html#fspromisescopyfilesrc-dest-mode)
