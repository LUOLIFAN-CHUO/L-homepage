---
schemaVersion: 1
slug: l-iving
kind: project
status: published
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
publishedOn: "2026-12-26"
projectUrl: https://github.com/LUOLIFAN-CHUO/mello-home
liveUrl: https://luolifan-chuo.github.io/mello-home/
technologies: [JavaScript, CSS, HTML]
screenshot:
  src: ./home.webp
  alt:
    ja: 黄色い壁の部屋に青いソファとオレンジのランプを置いた、インテリアショップのトップページ
    en: The home page of an interior shop, with a blue sofa and an orange lamp against a yellow wall
    zh: 家居店首页，黄色墙面前摆着蓝色沙发和橙色台灯
gallery:
  - src: ./home.webp
    label: { ja: トップ, en: Home, zh: 首页 }
    caption:
      ja: 部屋の写真を切り替えながら、気になる商品の「＋」を選べます。
      en: Move between room photos and pick the + on anything that catches your eye.
      zh: 切换房间照片，点感兴趣的商品上的「＋」。
  - src: ./detail.webp
    label: { ja: 商品の詳細, en: Item, zh: 商品详情 }
    caption:
      ja: 写真のランプを選ぶと、価格・素材・大きさが同じ画面で開きます。
      en: Pick the lamp in the photo and its price, material and size open on the same screen.
      zh: 点照片里的台灯，价格、材质和尺寸就在同一个画面里打开。
  - src: ./cart.webp
    label: { ja: カート, en: Cart, zh: 购物车 }
    caption:
      ja: 数量を変えると、送料と合計がすぐに変わります。
      en: Change the quantity and the shipping and total update at once.
      zh: 改变数量，运费和合计会马上更新。
  - src: ./mobile.webp
    label: { ja: スマホ, en: Mobile, zh: 手机版 }
    caption:
      ja: スマホでは写真の見せる範囲を変え、「＋」が商品からずれないようにしました。
      en: On a phone the photo is reframed and each + stays on its item.
      zh: 手机上会调整照片的显示范围，「＋」始终跟着商品。
locales:
  ja:
    name: L-iving
    tagline: |-
      この部屋の、
      あのランプがほしい。
    points:
      - { label: 詳細, text: "部屋の写真から家具や雑貨を選べる、架空のインテリアショップ。" }
      - { label: 表紙, text: 写真の「＋」から商品を選べる、架空のインテリアショップです。 }
  en:
    name: L-iving
    tagline: I want the lamp in that photo.
    points:
      - { label: Detail, text: "A fictional interior shop where you choose furniture from photos of rooms." }
      - { label: Cover, text: "A fictional interior shop where you pick items straight from the photo." }
  zh:
    name: L-iving
    tagline: |-
      照片里那盏灯，
      求链接。
    points:
      - { label: 详情, text: "从房间照片里挑家具和杂货的虚构家居店。" }
      - { label: 封面, text: 一家虚构的家居店，点照片上的「＋」就能挑商品。 }
---
# ja
## できること
写真に写っている商品を選び、色や大きさを確かめて、カートから注文までを試せます。実際の注文と決済は行いません。

## 担当したこと
画面の設計から実装までを一人で行いました。

## 工夫
検索では、ひらがなとカタカナ、全角と半角の違いを吸収しました。「らんぷ」でも「ランプ」が見つかります。

# en
## What it does
Choose an item in a photo, check its color and size, and take it from the cart to a simulated order. No real orders or payments are made.

## What I did
I designed and built the shop on my own.

## A design choice
Search treats hiragana and katakana, and full-width and half-width characters, as the same, so typing らんぷ finds ランプ.

# zh
## 能做什么
可以从照片里选商品，查看颜色和尺寸，再从购物车走到下单。不会产生真实的订单和付款。

## 我负责的部分
从界面设计到开发都由我一个人完成。

## 设计上的考虑
搜索时不区分平假名和片假名、全角和半角。输入「らんぷ」也能找到「ランプ」。
