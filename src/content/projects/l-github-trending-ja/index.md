---
schemaVersion: 1
slug: l-github-trending-ja
kind: project
status: published
publishedOn: "2026-12-11"
projectUrl: https://github.com/LUOLIFAN-CHUO/L-github-trending-ja
liveUrl: https://github-trending-preview.a72228937.workers.dev/
technologies: [TypeScript, GitHub Actions, Claude API, Cloudflare Workers]
screenshot:
  src: ./cover.webp
  alt:
    ja: 三言語の索引箱から、コードやスターの伸びを描いたカードが飛び出すイラスト
    en: Cards showing code and rising star counts emerging from a trilingual card catalogue
    zh: 三语索引盒中翻出的代码卡片，星标旁的朱红色箭头指向上升的柱状图
gallery:
  - src: ./screenshot.webp
    label: { ja: パソコン, en: Desktop, zh: 桌面版 }
    caption:
      ja: その日に増えたスター数と README の冒頭を一緒に読み、左右の矢印キーで前後のカードへ移れます。
      en: Read the opening of the README alongside the day's new stars. Use the arrow keys to flip between repositories.
      zh: 一张卡片里能看到当天新增的星标数和 README 开头。用左右方向键翻到上一个或下一个仓库。
  - src: ./screenshot-mobile.webp
    label: { ja: スマホ, en: Mobile, zh: 手机版 }
    caption:
      ja: スマホでは縦長のカードを上下にスワイプして読み進めます。画面上部で言語を切り替えられます。
      en: Swipe up or down between cards on a phone or change the language at the top of the screen.
      zh: 在手机上上下滑动浏览仓库，点顶部的语言按钮即可切换译文。
locales:
  ja:
    name: L-github-trending-ja
    tagline: 今日の GitHub Trending を、一枚ずつ読む。
    points:
      - { label: 詳細, text: 気になるリポジトリの説明と README を、原文と訳文で読み比べられます。 }
      - { label: 表紙, text: 毎朝、注目のリポジトリの説明と README の冒頭を日本語・英語・中国語に訳してカードにまとめます。 }
  en:
    name: L-github-trending-ja
    tagline: Today’s GitHub Trending, one card at a time.
    points:
      - { label: Detail, text: Compare a repository’s description and README with the original text. }
      - { label: Cover, text: "Every morning, browse repository descriptions and README excerpts in Japanese, English or Chinese." }
  zh:
    name: L-github-trending-ja
    tagline: 今天 GitHub 上有什么好项目？
    points:
      - { label: 详情, text: 遇到感兴趣的仓库，随时切换原文，对照着读简介和 README。 }
      - { label: 封面, text: 每天早上，把热榜仓库的简介和 README 开头译成中、日、英三种语言，一张卡片读一个项目。 }
---
# ja

GitHub Trending を 1 件ずつカードで読むサイトです。ふだん GitHub をあまり見ない人でも、説明と README の冒頭を自分の言語で読んで、試したいツールを見つけられます。ログインは要りません。

GitHub Actions が毎日ランキングと README を取得し、Claude API で日本語・英語・中国語に訳します。できあがったデータは静的なサイトとして Cloudflare Workers から配信しています。

# en

This site lets you read GitHub Trending one repository at a time. Even if you rarely browse GitHub, you can read each description and the opening of its README in your own language and find tools worth trying. No sign-in is needed.

Every day, GitHub Actions fetches the ranking and the READMEs, and the Claude API translates them into Japanese, English, and Chinese. The result is served as a static site from Cloudflare Workers.

# zh

这是一个把 GitHub Trending 做成卡片、一张一张读的网站。平时不怎么逛 GitHub 的人，也能用自己的语言读到每个仓库的简介和 README 开头，找到想试的工具。不需要登录。

GitHub Actions 每天抓取榜单和 README，再用 Claude API 翻成中文、日语和英语。生成的数据作为静态网站，由 Cloudflare Workers 提供访问。
