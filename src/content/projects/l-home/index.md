---
schemaVersion: 1
slug: l-home
kind: project
status: published
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
publishedOn: "2026-12-14"
projectUrl: https://github.com/LUOLIFAN-CHUO/L-home
liveUrl: https://luolifan-chuo.github.io/L-home/
technologies: [React, JavaScript, SVG, Canvas]
screenshot:
  src: ./cover.webp
  alt:
    ja: ソファの移動先を赤い破線で示した部屋のイラスト
    en: An illustrated room with a dashed red outline showing a new spot for the sofa
    zh: 房间布置插画，朱红色虚线标出沙发的新位置
gallery:
  - src: ./plan.webp
    label: { ja: 通路幅, en: Path width, zh: 通路宽度 }
    caption:
      ja: 部屋の入口からバルコニーまで、幅 70 cm で通れます。カーテンを開け、収納扉を閉めた例です。
      en: With the curtain open and the wardrobe doors closed, this layout leaves a 70 cm wide path to the balcony.
      zh: 在这个方案中，拉开窗帘、关上衣柜门，房门到阳台之间可以留出 70 cm 宽的通路。
  - src: ./editor.webp
    label: { ja: 編集画面, en: Editor, zh: 编辑器 }
    caption:
      ja: 左の一覧から家具を選び、間取り図に配置します。緑の破線は、部屋の入口からバルコニーまでの経路です。
      en: Pick furniture from the panel on the left and place it on the floor plan. The dashed green line traces a path from the door of the room to the balcony.
      zh: 从左侧家具库选取家具，在户型图上调整位置。绿色虚线标出了从房门到阳台的路线。
  - src: ./closed.webp
    label: { ja: カーテン（閉）, en: Curtain closed, zh: 合上窗帘 }
    caption:
      ja: カーテンを閉めると、机からベッドが見えなくなります。
      en: Closing the curtain screens the bed from the two desks.
      zh: 合上窗帘，把床铺与两张书桌隔开。
  - src: ./open.webp
    label: { ja: カーテン（開）, en: Curtain open, zh: 拉开窗帘 }
    caption:
      ja: カーテンを開けると、ベッドの足元を通ってバルコニーに出られます。
      en: Opening the curtain reveals the path past the foot of the bed to the balcony.
      zh: 拉开窗帘，床尾通向阳台的空间就露出来了。
locales:
  ja:
    name: L-home
    tagline: |-
      ここにソファを置いたら、
      バルコニーまで通れる？
    points:
      - { label: 詳細, text: "家具を動かして、通路幅を測れる間取りシミュレーター。" }
      - { label: 表紙, text: 間取り図で家具を動かして通路の幅を測り、同じ配置の部屋を 3D で見渡せます。 }
  en:
    name: L-home
    tagline: Will there be room to walk to the balcony if I put the sofa here?
    points:
      - { label: Detail, text: "A room planner that measures walking space as you move furniture." }
      - { label: Cover, text: "Arrange furniture on a floor plan, check the space to walk through, then switch to 3D to see the room." }
  zh:
    name: L-home
    tagline: |-
      沙发放这里，
      去阳台的路还够宽吗？
    points:
      - { label: 详情, text: "挪动家具，就能量出通路宽度的户型模拟器。" }
      - { label: 封面, text: 在户型图上试摆家具，检查过道宽度，再切换到 3D，看看布置好的家。 }
---
# ja
## 課題
机 2 台とベッド、ソファを一部屋に置こうと考えました。家具は収まっても、椅子を引いたときに後ろを通れるかが気になりました。

## 担当したこと
間取り図と 3D 表示を備えた間取りシミュレーターを、一人で設計・開発しました。

## できること
間取り図で椅子を動かし、残りの通路幅を測れます。3D 表示では、机からベッドが見えるかどうかも確認できます。

# en
## The problem
I wanted to fit two desks, a bed and a sofa in one room. Even if everything fit, could I still walk past the desks with the chairs pulled out?

## What I did
I designed and built the room planner on my own, with a floor plan and a 3D view.

## What it does
Move the chairs on the floor plan, check the path that is left and see the same layout in 3D.

# zh
## 要解决的问题
我想在一间房里放下两张书桌、一张床和一张沙发。家具摆得下，椅子拉开后还能走过去吗？

## 我负责的部分
我独立设计并开发了这款户型模拟器，包括平面图和 3D 视图。

## 能做什么
可以在平面图上挪动椅子、检查通路，再切到 3D 看同一套布置。
