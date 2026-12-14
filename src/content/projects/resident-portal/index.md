---
schemaVersion: 1
slug: resident-portal
kind: project
status: published
publishedOn: "2026-10-17"
cardLabel: Web App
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
      ja: 「エレベーターに閉じ込められた」という相談に対し、通常の回答を止め、防災センターへの連絡先を表示した画面です。
      en: When a resident reports being stuck in a lift, the chat displays the building’s emergency contact instead of generating a routine answer.
      zh: 住户说「我被困在电梯里了」。聊天窗口停止生成常规回答，直接显示大楼防灾中心的联系方式。
  - src: ./mobile.png
    label: { ja: 連絡先, en: Contacts, zh: 手机联系人 }
    caption:
      ja: スマホの連絡先一覧。平日、夜間・休日、緊急時に分けて、窓口とマニュアルの参照ページを表示します。
      en: The mobile directory lists daytime, after-hours and emergency contacts alongside the relevant handbook pages.
      zh: 手机端按工作日、夜间与节假日、紧急情况分列联系窗口，并标注对应的手册页码。
  - src: ./statistics.png
    label: { ja: 月次集計, en: Monthly stats, zh: 月度统计 }
    caption:
      ja: 管理画面では月ごとの質問件数と自己解決率を比較できます。グラフはサンプルを含む表示例で、運用実績ではありません。
      en: The dashboard compares monthly question counts and self-service resolution rates. These charts include sample data and do not represent production results.
      zh: 管理员可以按月比较提问量和自助解决率。图中含示例数据，仅用于展示界面，不代表实际运营成效。
locales:
  ja:
    name: Resident Portal
    tagline: 住まいの疑問にはマニュアルの根拠を添えて回答し、緊急の相談には連絡先を案内します。
    points:
      - { label: 詳細, text: 入居者が自分の言葉で相談すると、内容に応じてマニュアルの該当ページや連絡先を確認できます。 }
      - { label: 表紙, text: 物件ごとのマニュアルをもとに、入居者の質問に答える AI チャットです。 }
  en:
    name: Resident Portal
    tagline: Residents can ask questions in plain language, check the handbook page behind an answer or find help in an emergency.
    points:
      - { label: Detail, text: The chat checks urgency first. It cites the building handbook for routine questions and shows who to contact for urgent ones. }
      - { label: Cover, text: An AI chat that answers questions using each building’s resident handbook. }
  zh:
    name: Resident Portal
    tagline: 住户提问时，AI 会引用手册原文解答，遇到紧急情况就直接给出联系方式。
    points:
      - { label: 详情, text: 聊天窗口先判断问题是否紧急。日常问题给出带出处的回答，紧急情况直接显示联系窗口。 }
      - { label: 封面, text: 根据每栋楼的住户手册回答问题的 AI 助手。 }
---
# ja
SALT2 Bootcamp で個人開発しました。緊急度の判定と回答の生成を分け、通常の質問だけを回答処理に渡します。回答には資料名、ページ番号、引用を添え、元のページも画像で確認できます。

アプリとソースコードは非公開です。画面の物件名や電話番号は伏せています。

# en
I built this project independently during SALT2 Bootcamp. I separated urgency assessment from answer generation so only routine questions reach the answer step. Each answer includes the document title, page number and a quote, with an image of the original page for verification.

The app and source code are private. Building names and phone numbers are masked in the screenshots.

# zh
这是我在 SALT2 Bootcamp 独立开发的项目。我把紧急程度判断和回答生成分成两步，只有常规问题才进入问答流程。回答附上资料名、页码和引用，住户可以点开对应的手册原页核对。

应用和源码未公开。截图中的楼名和电话号码已遮盖。
