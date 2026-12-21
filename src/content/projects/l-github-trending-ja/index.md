---
schemaVersion: 1
slug: l-github-trending-ja
kind: project
status: published
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
publishedOn: "2026-12-11"
projectUrl: https://github.com/LUOLIFAN-CHUO/L-github-trending-ja
liveUrl: https://github-trending-preview.a72228937.workers.dev/
technologies: [TypeScript, GitHub Actions, Claude API, Cloudflare Workers]
screenshot:
  src: ./cover.webp
  alt:
    ja: 3 言語の索引箱から、コードやスター数の推移を描いたカードが飛び出すイラスト
    en: Cards showing code and rising star counts emerging from a trilingual card catalogue
    zh: 三语索引盒中翻出的代码卡片，星标旁的朱红色箭头指向上升的柱状图
gallery:
  - src: ./screenshot.webp
    label: { ja: パソコン, en: Desktop, zh: 桌面版 }
    caption:
      ja: 1 枚のカードに、その日に増えたスターの数と README の冒頭を表示します。左右の矢印キーでカードをめくれます。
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
      - { label: 詳細, text: "GitHub Trending をカード形式で読める画面を設計・実装し、毎朝のデータ取得から翻訳、公開までを自動化しました。" }
      - { label: 表紙, text: リポジトリの概要と README の冒頭を、日本語・英語・中国語で読めます。 }
  en:
    name: L-github-trending-ja
    tagline: Today’s GitHub Trending, one card at a time.
    points:
      - { label: Detail, text: "I designed and built the card viewer and automated the daily translation and publication of GitHub Trending in three languages." }
      - { label: Cover, text: "Every morning, browse repository descriptions and README excerpts in Japanese, English or Chinese." }
  zh:
    name: L-github-trending-ja
    tagline: 今天 GitHub 上有什么好项目？
    points:
      - { label: 详情, text: "我设计并开发了三语卡片阅读器，也实现了每天自动获取、翻译和发布 GitHub 热榜的流程。" }
      - { label: 封面, text: 每天早上，把热榜仓库的简介和 README 开头译成中、日、英三种语言，一张卡片读一个项目。 }
---
# ja
ログインせずに、リポジトリの概要と README の冒頭を原文と訳文で読み比べられます。GitHub Actions で毎朝上位 30 件を取得し、Claude API で日本語・英語・中国語に翻訳します。翻訳結果は静的サイトとして Cloudflare Workers で配信しています。

一部の README を取得できなかった場合は、公開後でも失敗した分だけ再取得できるようにしました。その日の順位や取得済みのデータは変わりません。

# en
Readers can compare each description and README excerpt with the original without signing in. Every day, GitHub Actions fetches the top 30 repositories. The Claude API translates the text into Japanese, English and Chinese. Cloudflare Workers serves the resulting static site.

If some READMEs are missing after publication, I can retry just those downloads without changing the day’s ranking or losing the entries already fetched.

# zh
访客无需登录，就能对照原文阅读仓库简介和 README 开头。GitHub Actions 每天获取排名前 30 的仓库，通过 Claude API 生成中、日、英三语译文，再由 Cloudflare Workers 发布静态站点。

如果发布后发现部分 README 没有取到，我可以只重试失败的部分，保留当天的排名和已获取的内容。
