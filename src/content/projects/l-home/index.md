---
schemaVersion: 1
slug: l-home
kind: project
status: published
publishedOn: "2026-12-14"
liveUrl: https://luolifan-chuo.github.io/L-home/
technologies: [React, JavaScript, SVG, Canvas]
screenshot:
  src: ./cover.webp
  alt:
    ja: ソファの移動先を赤い破線で示した部屋のイラスト
    en: An illustrated room with a dashed red outline showing a new spot for the sofa
    zh: 房间布置插画，朱红色虚线标出沙发的新位置
gallery:
  - src: ./editor.webp
    label: { ja: 編集画面, en: Editor, zh: 编辑器 }
    caption:
      ja: 左の家具一覧から家具を選び、間取り図に置きます。緑の破線が玄関からバルコニーまでの経路です。
      en: Pick furniture from the panel on the left and place it on the floor plan. The dashed green line traces a path from the entrance to the balcony.
      zh: 从左侧家具库选取家具，在户型图上调整位置。绿色虚线标出了从房门到阳台的路线。
  - src: ./closed.webp
    label: { ja: 3D・閉, en: 3D closed, zh: 3D 合帘 }
    caption:
      ja: カーテンを閉めると、机からベッドが見えなくなります。
      en: Closing the curtain screens the bed from the two desks.
      zh: 合上窗帘，把床铺与两张书桌隔开。
  - src: ./open.webp
    label: { ja: 3D・開, en: 3D open, zh: 3D 开帘 }
    caption:
      ja: カーテンを開けると、ベッドの足元を通ってバルコニーに出られます。
      en: Opening the curtain reveals the path past the foot of the bed to the balcony.
      zh: 拉开窗帘，床尾通向阳台的空间就露出来了。
  - src: ./plan.webp
    label: { ja: 2D・通路, en: 2D path, zh: 2D 通路 }
    caption:
      ja: この配置では、カーテンを開けて収納扉を閉めると、玄関からバルコニーまで幅 70 cm の通路が取れます。
      en: With the curtain open and the wardrobe doors closed, this layout leaves a 70 cm wide path to the balcony.
      zh: 在这个方案中，拉开窗帘、关上衣柜门，房门到阳台之间可以留出 70 cm 宽的通路。
locales:
  ja:
    name: L-home
    tagline: |-
      ソファを少し右に寄せても、
      バルコニーまで通れる？
    points:
      - { label: 詳細, text: 一部屋に二人分の机とベッド、ソファをどう置くか、試してみましょう。 }
      - { label: 表紙, text: 間取り図に家具を置いて通路の幅を確かめ、3D に切り替えて部屋の様子を見られます。 }
  en:
    name: L-home
    tagline: If I move the sofa to the right, can I still get to the balcony?
    points:
      - { label: Detail, text: "Try fitting two desks, a bed and a sofa into one room." }
      - { label: Cover, text: "Arrange furniture on a floor plan, check the space to walk through, then switch to 3D to see the room." }
  zh:
    name: L-home
    tagline: |-
      沙发往右挪一点，
      去阳台的路还够宽吗？
    points:
      - { label: 详情, text: 在同一套户型里，试试双人书桌、床和沙发怎么摆。 }
      - { label: 封面, text: 在户型图上试摆家具，检查过道宽度，再切换到 3D，看看布置好的家。 }
---
# ja
一部屋に二人分の机とベッド、ソファを置きたい。そんなとき、家具が収まるかどうかに加えて、椅子を引いたときにも通れるかを試せるようにしました。

# en
I wanted to fit two desks, a bed and a sofa into one room. Moving the chairs away from the desks and checking the path again shows whether there's still room to walk.

# zh
我想在同一间房里放下两张书桌、一张床和一张沙发。家具摆得下，坐下后把椅子往后挪，人还能走过去吗？在编辑器里移动椅子，再检查一次通路，就可以比较不同的摆法。
