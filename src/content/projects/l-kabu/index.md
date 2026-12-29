---
schemaVersion: 1
slug: l-kabu
kind: project
status: published
cardLabel: { ja: 個人開発・設計中, en: Solo project in design, zh: 个人开发·设计中 }
publishedOn: "2026-12-29"
projectUrl: https://github.com/LUOLIFAN-CHUO/market-atlas-demo
liveUrl: https://luolifan-chuo.github.io/market-atlas-demo/
technologies: [JavaScript, CSS, SVG]
screenshot:
  src: ./home.webp
  alt:
    ja: 銘柄ごとの買いの割合を、赤と緑の四角の大きさと色で示した画面
    en: A heatmap of stocks, with red and green blocks showing the share of buy predictions
    zh: 用红绿方块的大小和颜色表示各只股票看涨比例的画面
gallery:
  - src: ./home.webp
    label: { ja: ヒートマップ, en: Heatmap, zh: 热力图 }
    caption:
      ja: 面積は予想の件数、色は買いの割合です。件数が 20 件に満たない銘柄には、割合を出しません。
      en: Area shows the number of predictions, color the share of buys. Stocks with fewer than 20 get no percentage.
      zh: 面积是预测条数，颜色是看涨比例。不足 20 条的股票不显示比例。
  - src: ./view.webp
    label: { ja: 賛成と反対, en: Both sides, zh: 正反观点 }
    caption:
      ja: 銘柄を選ぶと観点が並び、観点を選ぶと、支持する発言と反対する発言を読めます。
      en: Select a stock to list its viewpoints, then a viewpoint to read the comments for and against it.
      zh: 点一只股票会列出观点，再点观点，就能读到支持和反对的发言。
  - src: ./compare.webp
    label: { ja: 株価との比較, en: Against price, zh: 和股价对比 }
    caption:
      ja: 株価と買いの割合の、どちらが先に動いたかを見比べる画面です。株価も架空です。
      en: This screen compares which moved first, the price or the share of buys. The prices are made up too.
      zh: 这个画面用来看股价和看涨比例谁先动。股价也是虚构的。
  - src: ./mobile.webp
    label: { ja: スマホ, en: Mobile, zh: 手机版 }
    caption:
      ja: スマホでも、同じヒートマップを使えます。
      en: The same heatmap on a phone.
      zh: 手机上也能用同一张热力图。
locales:
  ja:
    name: L-Kabu
    tagline: |-
      この株、
      みんなの声は？
    points:
      - { label: 詳細, text: "ネット上の投資家の声を集め、賛否の動きを追うヒートマップ。" }
      - { label: 表紙, text: 個人投資家の声を複数のサイトから集め、銘柄ごとの賛否を追う設計案。数字と発言は架空です。 }
  en:
    name: L-Kabu
    tagline: What is everyone saying about this stock?
    points:
      - { label: Detail, text: "A heatmap that gathers what investors say online and tracks how opinion moves." }
      - { label: Cover, text: "A design for gathering retail investor opinion from several sites and tracking it stock by stock. The numbers and comments are made up." }
  zh:
    name: L-Kabu
    tagline: |-
      这只股票，
      大家怎么说？
    points:
      - { label: 详情, text: "收集网上的股民声音，追踪舆论变化的热力图。" }
      - { label: 封面, text: 从多个网站收集散户的声音，追踪每只股票的看涨看跌。目前是设计方案，数字和发言都是虚构的。 }
---
# ja
## できること
銘柄を選ぶと、買いと売りの内訳と、それぞれの観点が開きます。情報源は混ぜずに、切り替えて見比べます。株価と並べて、賛否がいつ動いたかも追えます。

## 担当したこと
画面の設計と実装を一人で行いました。

## いまの段階
設計案のデモで、声を集める仕組みはこれから作ります。割合、件数、発言、株価はすべて架空で、投資の判断には使えません。

# en
## What it does
Select a stock to open its split of buys and sells and the viewpoints behind them. Sources are never mixed; you switch between them to compare. A price chart alongside shows when opinion moved.

## What I did
I designed and built the screens on my own.

## Where it stands
This is a design demo; the part that collects opinions is still to be built. Every percentage, count, comment and price is made up, and none of it is investment advice.

# zh
## 能做什么
点一只股票，会打开看涨看跌的数量和背后的观点。不同来源不混在一起，可以切换着对比。还能和股价放在一起，看舆论是什么时候变的。

## 我负责的部分
画面的设计和开发都由我一个人完成。

## 现在的阶段
这是设计方案的演示，收集功能还没有做。比例、条数、发言和股价全部是虚构的，不能用来判断投资。
