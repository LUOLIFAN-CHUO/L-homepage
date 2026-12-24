---
schemaVersion: 1
slug: team-memory
kind: project
status: published
cardLabel: { ja: OSS を改修した社内ツール, en: Internal tool built on open source, zh: 基于开源改造的内部工具 }
publishedOn: "2026-12-23"
technologies: [Hindsight]
figures: team-memory
screenshot:
  src: ./cover.webp
  alt:
    ja: 3 冊のノートから 1 枚ずつ選ばれた紙が、朱色の線で合流して 1 冊の大きな台帳につながるイラスト
    en: One selected page from each of three notebooks joins a single red line that leads into one large ledger
    zh: 三本笔记本各选出一页，沿着红线汇合，连到同一本大账册
locales:
  ja:
    name: Team Memory
    tagline: |-
      同じリポジトリでも、
      AI が知っていることは違う。
    points:
      - { label: 詳細, text: "個人の AI にたまった開発の経緯や判断の背景を整理し、チームで共有できる知識に変えるツールです。" }
      - { label: 表紙, text: AI と会話を重ねるうちに、メンバーごとの前提は少しずつずれていきます。個人の記憶から共有する内容だけを選び、チームの記憶としてそろえます。 }
  en:
    name: Team Memory
    tagline: |-
      Same repository,
      but every AI knows something different.
    points:
      - { label: Detail, text: "A tool that turns the history and reasoning stored in each person’s AI into knowledge the whole team can use." }
      - { label: Cover, text: "As each of us talks with our own AI, our assumptions slowly drift apart. This tool picks what is worth sharing from each person’s memory and brings it back together as one team memory." }
  zh:
    name: Team Memory
    tagline: |-
      同一个仓库，
      每个人的 AI 知道的却不一样。
    points:
      - { label: 详情, text: "把每个人的 AI 积累下来的开发经过和判断理由整理好，变成团队能共用的知识。" }
      - { label: 封面, text: 各自和 AI 聊着聊着，彼此的前提就会慢慢偏移。从个人记忆里只挑出值得共享的内容，重新对齐成一份团队记忆。 }
---
# ja
## コードだけでは分からないこと
今の実装は読めば分かっても、なぜそうなったのか、前に何を試したのかまでは分かりません。

## 担当したこと
OSS の Hindsight を土台に、共有する内容と、食い違ったときの更新のしかたを、社内の開発に合わせて改修しました。

今も修正を続けていて、効果の検証はこれからです。

## これからの構想
まだ実装していない仕組みです。

整理していて A さんと B さんの記憶が食い違ったら、Slack の dev-team に通知したいと考えています。

## 今後の課題
まだ解決していない課題です。

長く残す情報を、どう見分けるか

関係の薄い情報を、どう減らすか

メンバーの手間を、どう減らすか

開発への効果を、どう確かめるか

# en
## What the code can’t tell you
Reading it shows how things work today, but not why they ended up that way or what was tried before.

## What I did
I took Hindsight, an open source project, and adapted it to our own development: what gets shared, and how memories are updated when they disagree.

I’m still making fixes, and I haven’t measured the effect yet.

## Next idea
Not built yet.

When A’s and B’s memories turn out to conflict, I want the tool to post a message to the dev-team channel in Slack.

## Open questions
Not solved yet.

How to tell what is worth keeping

How to cut loosely related information

How to keep the upkeep low for the team

How to measure the effect on development

# zh
## 代码里看不出的事
读代码能看懂现在的实现，却看不出当初为什么这样做、之前试过什么。

## 我负责的部分
以开源项目 Hindsight 为底座，按公司内部的开发方式，改造了共享的内容范围和冲突时的更新方式。

目前还在修正，效果也还没有验证。

## 接下来的构想
还没有实现。

整理时如果发现 A 和 B 的记忆互相冲突，我想让它在 Slack 的 dev-team 里发消息通知。

## 今后的课题
还没有解决的问题。

怎样判断哪些信息值得长期保留

怎样减少关系不大的信息

怎样减轻成员维护的负担

怎样确认对开发的实际效果
