# ADR-006: Astro と TypeScript で作り、操作のある部品だけ React、スタイルは Tailwind CSS、部品キットは使わない

## Status
Accepted

## Date
2026-12-07

## Context
技術の与件は無かった（本人、講師、教材のどれからも指定なし）。要件は、内容が主体の静的なサイトであること、3 言語、内容の検査で不合格なら公開されないこと、スマホの 4G 相当で 2.5 秒以内の表示、Lighthouse の 4 項目が 90 点以上、運用費 0 円、ソースの公開（要件定義書 F-05、F-10、N-01、N-02、N-07、N-08）。

運営者の目標は東京の業務委託案件と正社員への応募で、公開したソースは選考する人が見る。サイトの見た目は運営者の審美眼を示すものでなければならない（N-05）。

## Decision
- フレームワークは Astro、言語は TypeScript
- 操作のある部品（入れ方のコピー、種類での絞り込み、言語の切り替え）だけ React で書く
- スタイルは Tailwind CSS。既製の部品キットは使わない
- 内容はサイトのソースと同じリポジトリに置く Markdown ファイル。データベースとサーバー側のプログラムを持たない
- 内容の検査とページの生成は公開の手続きの中で行ない、TypeScript で書く
- 実行場所は L4 インフラ・実行環境の段で決める
- 版は土台を作るときに選ぶ（要求定義書 §6「選定した版」）

## Alternatives Considered

### Next.js（静的書き出し）
- Pros: 求人で最も名前の挙がるフレームワーク
- Cons: 内容ファイルの検査と多言語の URL を自分で組む部分が増える
- Rejected: 内容が主体のサイトには Astro のほうが合う。求人で求められる TypeScript と React は、Astro の中で React の部品を書くことで示せる

### React を使わず、Astro だけで書く
- Pros: 構成が最も単純
- Cons: 公開するソースに React が現れない
- Rejected: 応募で示したい技術に React が含まれる。複雑さが少し増えることは受け入れる

### 既製の部品キットを使う
- Pros: 作るのが速い
- Cons: どのキットかがひと目で分かり、見た目が運営者のものにならない
- Rejected: 見た目そのものが作品である、という要求に反する

## Consequences
- 内容ファイルの決まりは Astro の内容コレクションの仕組みで書ける。ただし「どの内容の何が不合格かをすべて示す」（AC-10-2、AC-10-8）、「3 言語がそろっている」、「800 字以内」は公式文書で確かめられた範囲を超えるので、検査を自分で書く前提でコマンド体系の段で設計する
- 画面のモックは、部品キットが無く Tailwind CSS で書くので、単一の HTML で作れる
- 2026-12-07 に確かめた公式文書:
  - https://docs.astro.build/en/guides/content-collections/ （ローカルの Markdown、MDX、YAML、JSON にスキーマを付けられる。スキーマは Zod。設定ファイルは `src/content.config.ts`。違反時は「役に立つエラーを出す」とあるが、エラーが内容を名指しするかは書かれていない）
  - https://docs.astro.build/en/guides/internationalization/ （既定の言語と言語ごとの URL 接頭辞。既定では既定の言語に接頭辞が付かない。ブラウザの言語で自動的に転送する設定は載っていない）
  - https://docs.astro.build/en/guides/framework-components/ （フレームワークの部品は既定で静的な HTML になり、`client:*` を付けたものだけ JavaScript が送られる）
  - https://docs.astro.build/en/guides/styling/ （Tailwind は `astro add tailwind` で公式の Vite プラグインを入れる。`@astrojs/tailwind` は Tailwind 3 用）
