---
schemaVersion: 1
slug: resident-portal
kind: project
status: published
publishedOn: "2026-10-17"
cardLabel: { ja: 個人開発, en: Solo project, zh: 个人开发 }
technologies: [Next.js, TypeScript, PostgreSQL, Claude]
screenshot:
  src: ./cover.webp
  alt:
    ja: 質問と回答の吹き出しの下で、虫眼鏡が入居者マニュアルの一節を拡大している
    en: A magnifying glass highlights a passage in a resident handbook beneath a question and answer
    zh: 问答气泡下，放大镜标出了住户手册中回答问题的原文
gallery:
  - src: ./emergency.png
    label: { ja: 緊急時の案内, en: Urgent chat, zh: 紧急问答 }
    caption:
      ja: 「エレベーターに閉じ込められた」という相談には、通常の回答を生成せず、防災センターの連絡先をすぐに表示します。
      en: When a resident reports being stuck in a lift, the chat displays the building’s emergency contact instead of generating a routine answer.
      zh: 住户说「我被困在电梯里了」。聊天窗口停止生成常规回答，直接显示大楼防灾中心的联系方式。
  - src: ./mobile.png
    label: { ja: 入居者向け連絡先, en: Resident contacts, zh: 住户联系指南 }
    caption:
      ja: スマホの連絡先一覧です。平日、夜間・休日、緊急時に分けて、問い合わせ窓口とマニュアルの該当ページを案内します。
      en: The mobile directory lists daytime, after-hours and emergency contacts alongside the relevant handbook pages.
      zh: 手机端按工作日、夜间与节假日、紧急情况分列联系窗口，并标注对应的手册页码。
  - src: ./statistics.png
    label: { ja: 月次集計, en: Monthly stats, zh: 月度统计 }
    caption:
      ja: 管理画面で質問件数と自己解決率を月ごとに比較できます。グラフにはサンプルデータが含まれており、実際の運用実績を示すものではありません。
      en: The dashboard compares monthly question counts and self-service resolution rates. These charts include sample data and do not represent production results.
      zh: 管理员可以按月比较提问量和自助解决率。图中含示例数据，仅用于展示界面，不代表实际运营成效。
locales:
  ja:
    name: Resident Portal
    tagline: 住まいに関する質問にはマニュアルを引用して回答し、緊急時にはすぐに連絡先を案内します。
    points:
      - { label: 詳細, text: "SALT2 Bootcamp で、入居者の質問にマニュアルを引用して答える AI チャットを開発しました。アプリとソースコードは非公開です。" }
      - { label: 表紙, text: 物件ごとのマニュアルをもとに、入居者の質問に答える AI チャットです。 }
  en:
    name: Resident Portal
    tagline: Residents can ask questions in plain language, check the handbook page behind an answer or find help in an emergency.
    points:
      - { label: Detail, text: "I built an AI chat assistant for residents during SALT2 Bootcamp. The app and source code are private." }
      - { label: Cover, text: An AI chat that answers questions using each building’s resident handbook. }
  zh:
    name: Resident Portal
    tagline: 住户提问时，AI 会引用手册原文解答，遇到紧急情况就直接给出联系方式。
    points:
      - { label: 详情, text: "我在 SALT2 Bootcamp 独立开发了面向住户的 AI 问答助手。应用和源码不公开。" }
      - { label: 封面, text: 根据每栋楼的住户手册回答问题的 AI 助手。 }
---
# ja
緊急時にすぐ連絡先を案内できるよう、緊急度の判定と回答の生成を分けました。AI が回答を生成するのは、通常の質問に限ります。

入居者が回答の根拠を確かめられるよう、資料名とページ番号を示し、マニュアルの該当箇所を引用しています。ページ全体も画像で確認できます。

掲載画像では、物件名と電話番号を伏せています。

# en
I separated urgency checks from answer generation. For urgent requests, the chat immediately shows who to contact. Only routine questions reach the answer step. Each answer includes the handbook title, page number, a quote and an image of the page for verification.

Building names and phone numbers are masked in the screenshots.

# zh
我把紧急程度判断和回答生成分成两步。遇到紧急情况，系统直接显示联系方式，只有常规问题才进入问答流程。回答附上资料名、页码和引用，住户可以打开对应的手册原页核对。

截图中的楼名和电话号码已遮盖。
