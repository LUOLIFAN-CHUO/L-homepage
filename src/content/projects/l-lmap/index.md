---
schemaVersion: 1
slug: l-lmap
kind: project
status: published
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
publishedOn: "2026-12-26"
projectUrl: https://github.com/LUOLIFAN-CHUO/model-atlas
liveUrl: https://luolifan-chuo.github.io/model-atlas/
technologies: [JavaScript, SVG, HTML]
screenshot:
  src: ./home.webp
  alt:
    ja: 11 社の AI モデルの得点の推移を、濃紺の背景に色分けした折れ線で示した画面
    en: A dark dashboard charting the scores of AI models from 11 companies as colored lines
    zh: 深色背景上用彩色折线画出 11 家公司 AI 模型得分变化的画面
gallery:
  - src: ./home.webp
    label: { ja: モデルの進化, en: Timeline, zh: 发展时间轴 }
    caption:
      ja: 開発元ごとに、最高点を更新したモデルを線で結びました。点を選ぶと、得点と料金が開きます。
      en: Each line joins the models that set a new high score for their maker. Select a point for its scores and prices.
      zh: 每条线连起一家公司刷新最高分的模型。点一个点，就能看到得分和价格。
  - src: ./cost.webp
    label: { ja: 費用の比較, en: Cost, zh: 费用对比 }
    caption:
      ja: 総合点の上位 8 件を、入力 100 万・出力 25 万トークンの費用で比べた例です。首位は 22.50 ドル、5 位は 4.50 ドルでした。
      en: The top eight models by score, at 1 million input and 250,000 output tokens. First place costs $22.50 and fifth costs $4.50.
      zh: 综合分前 8 名，按输入 100 万、输出 25 万 Token 计算费用。第 1 名 22.50 美元，第 5 名 4.50 美元。
  - src: ./mobile.webp
    label: { ja: スマホ, en: Mobile, zh: 手机版 }
    caption:
      ja: スマホでも、絞り込みから比較まで同じ操作ができます。
      en: Filtering and comparing work the same way on a phone.
      zh: 在手机上，筛选和对比的操作也一样。
locales:
  ja:
    name: L-LMap
    tagline: |-
      1.8 点の差に、
      5 倍払う？
    points:
      - { label: 詳細, text: "54 の AI モデルを、得点と料金で見比べるダッシュボード。" }
      - { label: 表紙, text: AI モデルの首位と 5 位の差です。11 社 54 モデルを、得点と料金で見比べられます。 }
  en:
    name: L-LMap
    tagline: Would you pay five times the price for 1.8 more points?
    points:
      - { label: Detail, text: "A dashboard for comparing 54 AI models by score and price." }
      - { label: Cover, text: "That is the gap between the top AI model and the fifth. Compare 54 models from 11 companies by score and price." }
  zh:
    name: L-LMap
    tagline: |-
      只差 1.8 分，
      要付 5 倍的钱吗？
    points:
      - { label: 详情, text: "按得分和价格对比 54 款 AI 模型的数据看板。" }
      - { label: 封面, text: 这是 AI 模型第 1 名和第 5 名的差距。11 家公司的 54 款模型，得分和价格放在一起比。 }
---
# ja
## できること
開発元、公開時期、料金で絞り込み、最大 3 つのモデルの得点と料金を並べて比べられます。結果は CSV で保存できます。

## 担当したこと
データの整理、集計、グラフの設計と実装を一人で行いました。

## データの扱い
得点は LiveBench の成績を 7 分野ごとに平均し、さらに等しい重みで平均しました。2026 年 12 月 26 日時点のデータです。

# en
## What it does
Filter by maker, release date and price, then compare the scores and prices of up to three models. Results can be saved as CSV.

## What I did
I cleaned and aggregated the data, and designed and built the charts, on my own.

## How the data is handled
Scores average the LiveBench results within seven areas, then average the areas with equal weight. The data is a snapshot from 26 December 2026.

# zh
## 能做什么
可以按公司、发布时间和价格筛选，最多选 3 款模型对比得分和价格，结果能存成 CSV。

## 我负责的部分
数据整理、统计、图表设计和开发都由我一个人完成。

## 数据怎么算
得分先按 LiveBench 的 7 个领域分别取平均，再等权平均。数据截至 2026 年 12 月 26 日。
