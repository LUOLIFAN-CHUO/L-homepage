---
schemaVersion: 1
slug: l-homepage
kind: project
status: published
publishedOn: "2026-12-07"
projectUrl: https://github.com/LUOLIFAN-CHUO/L-homepage
technologies: [Astro, TypeScript, React, Tailwind CSS]
screenshot:
  src: ./screenshot.webp
  alt:
    ja: 紙色の背景に「L-ibrary」の文字と線画があるサイトの入口
    en: The L-ibrary homepage with its paper-colored background and line drawing
    zh: L-ibrary 首页，纸色背景上有站名和线稿
locales:
  ja:
    name: L-homepage
    tagline: このサイト自身。作ったものを三つの言語で紹介するライブラリです。
  en:
    name: L-homepage
    tagline: This website is a library of my work in Japanese, English, and Chinese.
  zh:
    name: L-homepage
    tagline: 这个网站本身，一个用日语、英语和中文介绍我做过的作品的库。
---
# ja

作ったものを紹介する個人サイトです。日本語を入口にして、同じ項目を英語と中国語でも読めるようにしました。

項目の三語の説明と画像を Git で管理し、公開前にまとめて検査します。画面は Astro で静的に生成し、連絡先のメニューには React を使っています。

# en

This is a personal site for sharing my work. It opens in Japanese, and readers can switch to English or Chinese while staying on the same project.

I keep each project's translations and screenshot in Git and validate them together before publishing. Astro generates the static pages, and React handles the contact menu.

# zh

这是我用来介绍自己作品的个人网站。入口默认显示日语，读者可以在同一项目的页面切换至英语或中文。

我用 Git 管理每个项目的三语介绍和截图，发布前统一检查。页面由 Astro 静态生成，联系菜单由 React 处理。
