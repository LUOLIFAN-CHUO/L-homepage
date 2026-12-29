# ADR-025: 見せたい作品を先頭に固定し、画面の幅いっぱいの口絵で見せる

## Status
Accepted（順番と口絵の間の余白は [ADR-026](ADR-026-heatmap-plate-with-fictional-numbers-first.md) で改めた）

## Date
2026-12-27

## Context
本人が新しい作品 2 件（L-iving、L-LMap）を加え、フロントエンドのデザインとデータ分析の力を見せたいと求めた。この 2 件を「最显眼的位置」に置き、Resident Portal、L-GitTok を続ける順番も本人が決めた。

これまでの並びは公開日の新しい順だけで（R-02-1）、順番を選べなかった。展示（ADR-014）はどの作品も同じ大きさの枠に縮めるので、部屋の写真やグラフのように、絵そのものが見どころの作品が目立たなかった。

本機の比較ページで、1 件が画面の幅を使い切る口絵、2 件を左右に並べる見開き、今までの展示の 3 案を比べた。本人は「感觉A挺好的,我想把GitTok也改成这种形式」と口絵を選び、「詳細、実際に試す感觉太不明显了,你觉得加个小卡片会好一点吗?」と、リンクを目立たせることも求めた。

## Decision
- 先頭に置く作品とその順番を、`src/content/model.ts` の `featured` の 1 か所で決める。今は L-iving、L-LMap、Resident Portal、L-GitTok。ほかの作品は、今までどおり新しい順に小さなカードで続ける。`featured` の作品が 2 件に満たないときは、新しい作品で補う。
- 入口（S-01）は先頭の 2 件、ポートフォリオ（S-02）は `featured` の全件を大きく見せる。並びが新しい順ではなくなるので、入口の見出しを「主なプロジェクト」に改める。入口の「ほかのプロジェクト」は、続きにあたる 3 件目へ移る。
- L-iving、L-LMap、L-GitTok は、画面の端から端までの口絵にする。地の色はその作品の画面から取る。絵は、L-iving が店の写真と「＋」、L-LMap が実際のグラフ、L-GitTok が実際のカードの束。グラフとカードは、見ている言語の画面を写す。
- 口絵の無い作品は、左に文字、右に挿絵を本文の幅に並べる。今は Resident Portal だけで、口絵が続く並びの息継ぎになる。
- 大きく見せる作品に出す文字は、番号、担当範囲、名前、一言、要点の 2 件目、リンクにする。要点の表と技術は出さない。技術は詳細で読める。
- 「詳細」と「実際に試す」は、1 枚の磨りガラスの小さなカードに並べる。形はどの作品も同じで、縁のグラデーションと明るい一片の色だけを隣の絵から取る。明るい一片は、指した側へ滑る。絵のどこを押しても詳細へ進めるが、読み上げと Tab には「詳細」だけを渡す。
- 小さなカードの角丸は 16px、中の一片は 11px とし、`--radius`（2px）の例外にする。硬い縁の不透明なカードは、絵の上で浮いて見えるため。
- 詳細から戻る先（`#project-…`）は、フォーカスを受け取らない要素に置く。今までは展示そのものに置いていて、戻るたびに朱の枠が残っていた。Tab は、今までどおり戻った作品から続く。

## Alternatives Considered
- 順番を各作品の内容ファイルに数字で書く: 1 件動かすと、ほかの作品の数字も直すことになる。口絵を作るときはどのみちコードを書くので、順番もそばに置いた。
- 見開き（2 件を左右に並べる）: 1 件あたりの絵が半分になる。本人は口絵を選んだ。
- 不透明な小さなカード（リンクごとに 1 枚、または文字とリンクをまとめて 1 枚）: 本人が「都感觉很突兀」と退けた。磨りガラスの案で「可以,满意了」と合意した。
- 公開されている部品: Magic UI の Shine Border は、縁だけにグラデーションを見せる作り方を参考にし、部品は入れなかった。liquid-glass-react は、屈折が Safari と Firefox で見えない。

## Consequences
- 新しく公開した作品は、小さなカードの先頭に入る。大きく見せるには `featured` に足す。
- 口絵にするには、画像を `public/plates/<slug>/`、代替テキストを `src/site/plates.ts`、組み方を `PlateArt.astro`、色を `src/styles/exhibit.css` に足す。足さなければ、文字と挿絵の並びになる。
- 口絵には、768px 未満で使う小さい画像も用意する。L-iving の写真を 1 枚（303 KB）で済ませたときは、一覧の LCP が 4.4 秒になり、N-01 を満たさなかった。束の後ろのカードの画像は、見える高さまでで切る。主のスクリーンショットには幅 960 を足し、スマホが 1280 を読まずに済むようにした。
- グラフとカードは 2026-12-26 の画面を写したもの。元の作品が変わったら撮り直す。
- L-iving と L-LMap は、このサイトでの呼び名。スクリーンショットは公開中の画面をそのまま写すので、画面の中には元の名前の mello、Model Atlas が出る。
- 要点の見出し（`label`）と 3 件目は、どの画面にも出なくなった。内容の検査（R-10-9）は変えていない。
- 一片が滑る動きは、Chrome 131、Firefox 147、Safari 26 から働く。それより前では、一片は「実際に試す」に止まる。CSS の書き方と対応状況は MDN で確かめた: [anchor-name](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/anchor-name)、[anchor-scope](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/anchor-scope)、[position-anchor](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/position-anchor)、[anchor()](https://developer.mozilla.org/docs/Web/CSS/Reference/Values/anchor)、[backdrop-filter](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/backdrop-filter)、[mask-composite](https://developer.mozilla.org/docs/Web/CSS/Reference/Properties/mask-composite)、[@property](https://developer.mozilla.org/docs/Web/CSS/Reference/At-rules/@property)。
- 原型（`mocks/screens.html`）は更新していない。
