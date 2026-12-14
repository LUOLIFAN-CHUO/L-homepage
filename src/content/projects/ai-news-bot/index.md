---
schemaVersion: 1
slug: ai-news-bot
kind: project
status: published
publishedOn: "2026-10-20"
cardLabel: Slack Bot
technologies: [Claude, Google Cloud, Cloud Storage, Slack]
screenshot:
  src: ./cover.webp
  alt:
    ja: ニュース原稿を打ち出す、赤いリボンのタイプライター
    en: A typewriter with a red ribbon printing a news bulletin
    zh: 一台装着红色墨带的打字机正在打出新闻简报
gallery:
  - src: ./web.png
    label: { ja: Web 版, en: Web edition, zh: 网页版 }
    caption:
      ja: AI News Daily の Web 版。左に要約と出典、右に記事の流れと数字をまとめた図を載せています。
      en: The AI News Daily web edition pairs a summary and source link on the left with a diagram and key figures on the right.
      zh: AI News Daily 网页版把摘要和来源放在左侧，右侧用流程图和关键数字解释这条新闻。
  - src: ./slack.png
    label: { ja: Slack 配信, en: Slack post, zh: Slack 推送 }
    caption:
      ja: 朝の Slack 投稿。冒頭のリンクからその日の Web 版を、末尾の出典一覧から元の記事を開けます。
      en: The link at the top of the morning Slack post opens that day’s web edition. The links at the bottom lead to the original articles.
      zh: 每天早上的 Slack 消息顶部可以打开当日网页版，底部列出每条新闻的原文链接。
locales:
  ja:
    name: AI News Bot
    tagline: 毎朝 Slack に届く AI ニュース。気になる話題は図解付きの Web 版で読めます。
    points:
      - { label: 詳細, text: 社内ニュース Bot に、Slack の投稿から開ける日刊の Web 版を追加しました。 }
      - { label: 表紙, text: 見出しを Slack で確認し、Web 版で要点と出典をたどれます。 }
  en:
    name: AI News Bot
    tagline: A morning AI briefing in Slack, with an illustrated web edition for a closer look.
    points:
      - { label: Detail, text: I added a daily web edition to an existing internal news bot so readers could open it directly from Slack. }
      - { label: Cover, text: Scan headlines in Slack and open the web edition for diagrams and sources. }
  zh:
    name: AI News Bot
    tagline: 每天早上在 Slack 收到 AI 新闻简报，感兴趣的内容可以点开网页版看图解。
    points:
      - { label: 详情, text: 我给团队已有的新闻机器人加了网页版，让同事从 Slack 消息就能打开当天的图文简报。 }
      - { label: 封面, text: 在 Slack 浏览标题，到网页版看图解、查来源。 }
---
# ja
エンジニアインターンとして、Web 版の要件定義から設計、実装、テスト、本番反映までを担当しました。Claude で HTML を生成し、検証を経て Cloud Storage に保存し、日付ごとに配信します。

社内向けのため、アプリとソースコードは非公開です。画面は別々の日の配信例です。

# en
During my engineering internship, I took the web edition from requirements and design through implementation, testing and deployment. The system generates HTML with Claude, validates it and stores each dated edition in Cloud Storage.

The app and source code are private to the company. The two screenshots show different days’ editions.

# zh
实习期间，我负责网页版的需求梳理、设计、开发、测试和上线。系统用 Claude 生成 HTML，自动校验后保存到 Cloud Storage，按日期发布。

应用和源码仅供公司内部使用。两张截图来自不同日期的简报。
