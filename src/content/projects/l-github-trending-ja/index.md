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
  src: ./screenshot.webp
  mobileSrc: ./screenshot-mobile.webp
  alt:
    ja: リポジトリ 1 件の説明と、その日に増えたスター数を 1 枚のカードで見せる画面
    en: A single card showing one repository's description and the stars it gained that day
    zh: 用一张卡片显示一个仓库的简介和当天新增星标数的界面
locales:
  ja:
    name: L-github-trending-ja
    tagline: 毎日の GitHub Trending を日本語・英語・中国語に訳し、1 件ずつ読めるビューアです。
    points:
      - label: 更新
        text: 毎朝、その日のランキングを自動で取得
      - label: 言語
        text: 日本語・English・中文。原文にも切り替えられる
      - label: 操作
        text: ← → で前後のリポジトリへ
  en:
    name: L-github-trending-ja
    tagline: A viewer for each day's GitHub Trending, translated into Japanese, English, and Chinese, one repository at a time.
    points:
      - label: Updates
        text: Fetches the day's ranking automatically every morning
      - label: Languages
        text: Japanese, English, and Chinese, with the original one key away
      - label: Controls
        text: ← → to move between repositories
  zh:
    name: L-github-trending-ja
    tagline: 每天的 GitHub Trending，翻成中文、日语和英语，一张一张刷着看。
    points:
      - label: 更新
        text: 每天早上自动抓取当天的热榜
      - label: 语言
        text: 中文、日本語、English，随时可以看原文
      - label: 操作
        text: ← → 翻到上一个、下一个仓库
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
