---
schemaVersion: 1
slug: l-homepage
kind: project
status: published
unlisted: true
publishedOn: "2026-12-07"
projectUrl: https://github.com/LUOLIFAN-CHUO/L-homepage
technologies: [Astro, TypeScript, React, Tailwind CSS]
screenshot:
  src: ./screenshot.webp
  mobileSrc: ./screenshot-mobile.webp
  alt:
    ja: 紙色の背景に「L-ibrary」の文字と線画、棚に立つ 2 冊の本があるサイトの入口
    en: The L-ibrary homepage with its paper-colored background, line drawing and two books on a shelf
    zh: L-ibrary 首页，纸色背景上有站名、线稿和书架上的两本书
locales:
  ja:
    name: L-homepage
    tagline: 開発したアプリを 3 言語で紹介するポートフォリオサイトです。
    points:
      - label: 言語
        text: 日本語を基本に、英語・中国語にも切り替え可能
      - label: 内容
        text: プロジェクトごとに 3 言語の紹介文と画像を Git で管理
      - label: 公開
        text: チェックに合格した内容だけを自動公開
  en:
    name: L-homepage
    tagline: This website is a library of my work in Japanese, English, and Chinese.
    points:
      - label: Languages
        text: Opens in Japanese, with English and Chinese one click away
      - label: Content
        text: Each project's three translations and screenshot live in Git
      - label: Publishing
        text: Only versions that pass the checks go live, automatically
  zh:
    name: L-homepage
    tagline: 这个网站本身，一个用日语、英语和中文介绍我做过的作品的库。
    points:
      - label: 语言
        text: 默认日语，可以切换到英语和中文
      - label: 内容
        text: 每个项目的三语介绍和截图都放在 Git 里
      - label: 发布
        text: 只有通过检查的版本才会自动上线
---
# ja

このサイトは日本語で開きます。英語や中国語に切り替えても、同じプロジェクトのページを読み続けられるようにしました。

プロジェクトごとに 3 言語の紹介文と画像を Git で管理し、公開前にまとめてチェックしています。各ページは Astro で静的に生成し、連絡先メニューには React を使いました。

# en

This is a personal site for sharing my work. It opens in Japanese, and readers can switch to English or Chinese while staying on the same project.

I keep each project's translations and screenshot in Git and validate them together before publishing. Astro generates the static pages, and React handles the contact menu.

# zh

这是我用来介绍自己作品的个人网站。入口默认显示日语，读者可以在同一项目的页面切换至英语或中文。

我用 Git 管理每个项目的三语介绍和截图，发布前统一检查。页面由 Astro 静态生成，联系菜单由 React 处理。
