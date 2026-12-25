---
schemaVersion: 1
slug: resident-portal
kind: project
status: published
publishedOn: "2026-10-17"
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
figures: resident-portal
technologies: [Next.js, TypeScript, PostgreSQL, Claude]
screenshot:
  src: ./cover.webp
  alt:
    ja: 質問と回答の吹き出しの下で、虫眼鏡がオフィスビルのマニュアルの一節を拡大している
    en: A magnifying glass highlights a passage in an office building handbook beneath a question and answer
    zh: 问答气泡下，放大镜标出了写字楼手册中回答问题的原文
gallery:
  - src: ./home.webp
    label: { ja: まずトップから探す, en: Start from the home page, zh: 先从主页找 }
    caption:
      ja: よくある質問、利用ガイド、|連絡先をまとめました。
      en: FAQs, the user guide and contacts are in one place.
      zh: 常见问题、使用指南、|联系方式放在一起。
  - src: ./answer.webp
    label: { ja: なければ AI に聞く, en: Then ask the AI, zh: 找不到就问 AI }
    caption:
      ja: 回答に付いた|ページ番号から、|元のページを|確認できます。
      en: Each answer gives the handbook page, so you can check the original.
      zh: 回答标出手册页码，|可以点开原页核对。
  - src: ./emergency.webp
    label: { ja: 緊急時は、すぐ電話, en: "In an emergency, just call", zh: 紧急时直接打电话 }
    caption:
      ja: 閉じ込めなどのときは、|AI が答えず|連絡先を出します。
      en: If you are stuck in a lift, the AI doesn’t answer. It shows who to call.
      zh: 被困电梯时，|AI 不作答，|立刻显示联系电话。
  - src: ./questions.webp
    label: { ja: 管理画面の質問ログ, en: Question log for managers, zh: 管理端的提问记录 }
    caption:
      ja: 赤い枠は、マニュアルに記載がなく AI が答えなかった質問です。画面の多くはサンプルデータで、物件名は伏せています。
      en: Red boxes mark questions the handbook doesn’t cover, so the AI gave no answer. Most rows are sample data, and building names are masked.
      zh: 红框是手册里没写、AI 没有回答的问题。画面大部分是示例数据，楼名已遮盖。
locales:
  ja:
    name: Resident Portal
    tagline: |-
      答えはマニュアルにある。
      でも、見つからない。
    points:
      - { label: 詳細, text: オフィスビルごとのマニュアルをもとに、テナントの質問に答えます。マニュアルの更新や、答えられなかった質問の確認にも使えます。 }
      - { label: 表紙, text: オフィスビルのマニュアルをもとに、テナントの質問に答える AI チャットです。 }
  en:
    name: Resident Portal
    tagline: |-
      The answer is in the handbook.
      It’s just hard to find.
    points:
      - { label: Detail, text: "Answers tenants’ questions from each office building’s handbook, and helps managers update the handbook and see what went unanswered." }
      - { label: Cover, text: An AI chat that answers tenants’ questions from each office building’s handbook. }
  zh:
    name: Resident Portal
    tagline: |-
      手册里有答案，
      却很难找到。
    points:
      - { label: 详情, text: 根据每栋写字楼的手册回答租户的问题，也帮管理方更新手册、看到没答上的问题。 }
      - { label: 封面, text: 根据每栋写字楼的手册回答租户问题的 AI 助手。 }
---
# ja
## 担当したこと
SALT2 Bootcamp で、一人で設計・開発しました。利用者と困りごとは課題の設定です。

## 工夫
緊急時にすぐ連絡先を案内できるよう、緊急度の判定と回答の生成を分けました。AI が回答を生成するのは、通常の質問に限ります。

# en
## What I did
I designed and built it on my own during SALT2 Bootcamp. The users and their problems come from the course brief.

## A design choice
I separated urgency checks from answer generation. For urgent requests, the chat immediately shows who to contact. Only routine questions reach the answer step.

# zh
## 我负责的部分
我在 SALT2 Bootcamp 独立设计并开发了这款助手。使用者和困扰来自课题设定。

## 设计上的考虑
我把紧急程度判断和回答生成分成两步。遇到紧急情况，系统直接显示联系方式，只有常规问题才进入问答流程。
