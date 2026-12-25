---
schemaVersion: 1
slug: l-nisa
kind: project
status: published
unlisted: true
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
publishedOn: "2026-12-22"
technologies: [Python, GitHub Actions, SVG]
screenshot:
  src: ./cover.webp
  alt:
    ja: 山の稜線が目盛りの赤い針より下がり、糸でつながった卓上ベルが鳴っているイラスト
    en: A mountain ridge falls past a red pointer on a ruler, and a thread from the pointer rings a desk bell
    zh: 山脊线降到标尺的红色指针以下，指针上的红线拉响了桌上的铃
gallery:
  - src: ./reached.webp
    label: { ja: ライン到達時, en: Level reached, zh: 到档时 }
    caption:
      ja: GitHub リポジトリのトップページです。基準価額が売却価格から 8% 下がり、設定したラインに達したので、山が赤くなっています。次のラインまでの差と、予定までの日数もわかります。2024 年 7 月 26 日の相場で再現した例で、売却日と買い戻しの判断日は架空です。
      en: This is the home page of the GitHub repository, in Japanese. The mountain is red because the fund has fallen 8% from the sale price, one of the levels I set. The page also shows the gap to the next level and the days left until key dates. Recreated with market data from July 26, 2024. The sale date and the buy-back decision date are made up.
      zh: 这是 GitHub 仓库的首页（日语版）。基金比卖出价跌了 8%，到了设定的档位，所以山变成红色。页面上还能看到离下一档差多少、各个日程还剩几天。画面用 2024 年 7 月 26 日的行情重现，卖出日和买回评估日是虚构的。
  - src: ./alert.webp
    label: { ja: 通知（中国語）, en: Alert (Chinese), zh: 提醒 }
    caption:
      ja: 同じ日の通知です。冒頭で、下落の内訳を「世界株 約 −3.8%、為替 約 −4.9%（円高）」と示します。通知は GitHub の Issue として作成され、メールで届きます。画像は再現した本文で、GitHub の画面ではありません。売却日と買い戻しの判断日は架空です。
      en: The alert for the same day. It opens with the cause, about −3.8% from global stocks and −4.9% from a stronger yen. Alerts are created as GitHub Issues and arrive by email. This image shows the recreated text, not a GitHub screen. The sale date and the buy-back decision date are made up.
      zh: 同一天的提醒。开头先说原因，全球股市约 −3.8%，汇率约 −4.9%（日元升值）。提醒会建成 GitHub Issue，再由邮件送达。图中是重现的正文，不是 GitHub 的界面截图，卖出日和买回评估日是虚构的。
  - src: ./usual.webp
    label: { ja: ふだん, en: Quiet day, zh: 平时 }
    caption:
      ja: ラインに達していない日は山が青く、この日は −5% まであと 4.0% でした。ページには日本語版と中国語版があります。2024 年 7 月 17 日の相場で再現した例で、売却日と買い戻しの判断日は架空です。
      en: On a quiet day the mountain stays blue. Here the fund is 4.0 points away from the −5% level. The page comes in Japanese and Chinese. Recreated with market data from July 17, 2024. The sale date and the buy-back decision date are made up.
      zh: 没到档位时，山是蓝色的。这一天离 −5% 还差 4.0%。首页有中文和日语两版。画面用 2024 年 7 月 17 日的行情重现，卖出日和买回评估日是虚构的。
locales:
  ja:
    name: L-nisa
    tagline: |-
      相場は毎日見たくない。
      買い戻しも先送りしたくない。
    points:
      - { label: 詳細, text: "投資信託の買い戻しを考えるタイミングを知らせる、自分用の通知ツール。" }
      - { label: 表紙, text: ふだんは週 1 回のまとめだけ。決めた下落幅や為替レートに達したときと、大事な予定の前に知らせます。値下がりが株安と円高のどちらによるものかも示します。 }
  en:
    name: L-nisa
    tagline: I don’t want to watch the market every day, but I don’t want to keep putting off buying back in.
    points:
      - { label: Detail, text: "A personal alert tool that tells me when to think about buying back into a fund." }
      - { label: Cover, text: "It normally sends one summary a week. It alerts me when the fund or the yen reaches a level I set, or when a key date is near, and shows whether stocks or the yen moved the price." }
  zh:
    name: L-nisa
    tagline: |-
      不想天天盯盘，
      又怕一直拖着不买。
    points:
      - { label: 详情, text: "到了该考虑买回基金的时候，提醒我一声的自用工具。" }
      - { label: 封面, text: 平时每周只有一封周报。到了设定的跌幅、汇率或重要日子才提醒，并说明是股市跌了还是日元升了。 }
---
# ja
## 課題
NISA で持っていた全世界株式の投資信託を売却し、数回に分けて買い戻すことにしました。株価の変動も急な円高も、買い戻すときの価格に響きます。毎日相場を見るのは避けたい一方で、先延ばしになるのも心配でした。

## 担当したこと
自分の困りごとから要件をまとめ、作るものと作らないものを決め、画面デザインの最終確認をしました。コードは Claude Code が書いています。

## 工夫
売買も予測もせず、知らせることだけに絞りました。ふだんは週 1 回のまとめだけを送り、決めたラインに達したときと、大事な予定の前に通知します。

定期チェック、通知、ページの更新はすべて GitHub 上で動きます。通知はメールで届くので、スマホアプリも自前のサーバーも要りません。

公表前の基準価額は、株価指数と為替から推定します。過去約 5 年の 1,209 営業日で実際の値と比べ、誤差は平均 0.24% でした。

掲載時点では動かし始めたばかりで、長く使った結果はまだありません。

# en
## The problem
I sold a global stock fund in my NISA, Japan’s tax-free investment account, and planned to buy it back in stages. Stock swings and a sudden rise in the yen both change what I would pay. I didn’t want to check the market every day, but I was also worried I would keep putting it off.

## What I did
I defined the problem, set the requirements, decided what to build and what to leave out, and approved the interface design. Claude Code wrote the code.

## Design choices
It only sends alerts. It doesn’t trade or make predictions. I normally get one summary a week, plus an alert when a level is reached or a key date is near.

The scheduled checks, alerts and page updates all run on GitHub. Alerts arrive by email, so it needs no phone app and no server of its own.

Before the official fund price is published, the tool estimates it from a stock index and the exchange rate. Checked against 1,209 trading days over about five years, the average error was 0.24%.

It had only just started running when I added it here, so there are no long-term results yet.

# zh
## 要解决的问题
我卖掉了 NISA 里的全世界股票基金，打算分批买回。股市波动和日元急升都会影响买回的成本。我不想天天盯盘，又怕一直拖着不买。

## 我负责的部分
我提出问题，定下需求和取舍，并确认界面设计。代码由 Claude Code 编写。

## 设计上的考虑
它只提醒，不下单，也不预测。平时每周一封周报，到了设定的档位或重要日子才提醒。

定时检查、通知和首页更新全部跑在 GitHub 上。提醒走邮件，不需要手机 App，也不用自己的服务器。

官方净值公布前，用股票指数和汇率估算。拿近五年 1,209 个交易日的实际净值对照，平均误差 0.24%。

放进作品集时它刚上线，还没有长期使用的结果。
