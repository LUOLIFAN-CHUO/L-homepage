# データモデル設計書: L-homepage

> V モデル: L4 詳細設計・データモデル / 確かめるもの: 単体テスト
> 1 周目のファイル、欄、参照、状態、検査を定める。公開先と成功した公開の基準の取得・更新は実行環境段に受け渡す。
> 上流: [要件定義書](./02-requirements.md)、[画面設計書](./03-screens.md)、[コマンド体系](./04-commands.md)。合意: ADR-011。

## 0. 共通方針

本人が 2026-12-07 に「三語同ファイル、プロジェクト資料同フォルダ」の推薦を選択した。中国語の非公開要点を公開リポジトリの外に置く既存の方針を維持する。

| 項目 | 決定 |
|------|------|
| ストア・エンジン | ファイル。手で編集する内容の正は Git 管理の Markdown と画像。データベースと ORM はない（ADR-006）。ファイル用に共通の段骨格からテンプレートを派生した |
| 読取・検査 | TypeScript の共通検査で構造と全件の関係を検査し、合格した内容だけを Astro の生成へ渡す。フレームワークの最初の例外だけで全件検査を終わらせない |
| 版 | 各内容と公開基準に `schemaVersion: 1`。整数 1 だけを受ける。未知の版は型・形式のエラー。ライブラリの版は土台作成時に選定する |
| 言語 | 固定キー ja / en / zh。各キーは必須で null 不可。欠落時に日本語から自動補完しない |
| 所有 | 全内容の所有・編集者は U-02 の 1 人。ユーザー ID、テナント ID、訪問者の情報は持たない |
| ID | プロジェクトは `slug`。フォルダ名と一致させ、公開後に変更・再利用・削除しない。表示する名前は修正可。紹介は固定の 1 ファイル。T-03 は版の識別を持つ自動生成データ |
| 時刻 | 公開日は日付だけ。Asia/Tokyo の実行開始日で未来日を検査。公開基準の実際の公開時刻は UTC の RFC 3339 文字列。並び順に公開時刻は使わない |
| 空と null | 必須文字列は trim 後に空でない。任意の欄は未登録ならキーを省く。空文字・null を未登録の代わりにしない。T-03 初回の明示的な null だけは別表に従う |
| 未知の欄 | 定義した欄以外を受け付けない。誤綴りの欄を黙って捨てない。YAML / JSON の重複キーも形式エラー |
| 保存と削除 | 手で編集するファイルの履歴を Git に保持する。公開前で T-03 にない項目だけは取り消してよい。公開後の項目の削除・公開終了は 1 周目では受け付けない |
| 本文 | 三語を同じ Markdown の言語節に書く。空行で区切った段落と、`## ` で始まる節の見出しを表示する（ADR-021）。HTML / JSX / スクリプトは実行しない |

### 保存構造

```text
src/content/
  projects/
    <slug>/
      index.md            # 共通属性、三語の名前・一言・本文
      screenshot.webp     # 同じ項目の画像。PNG / JPEG / WebP を許可
  profile.md              # 表示名、三語の位置づけ、技術、履歴、資格、外部リンク
templates/
  project.md              # コピー元。検査・生成の走査外
.local/
  published-baseline.json # T-03 の実行用コピー。Git と公開成果物の外
```

公開用の項目として読む Markdown は `src/content/projects/*/index.md` のみ。想定外の Markdown が同じ内容領域に置かれた場合は形式エラーにし、黙って未公開にしない。紹介の Markdown は `src/content/profile.md` の 1 件のみ。画像は同じ項目フォルダの通常ファイル。未参照の画像を公開成果物へ丸ごとコピーしない。

テンプレートと例は製品の項目ではない。書きかけの原稿、中国語の元の要点、秘密の値は公開リポジトリに置かない。実装時に `.gitignore` で `.local/` と一時生成物を除外するが、非公開要点の保存場所の代わりにはしない。ここでは構造を定義し、実ファイルや実績の内容はまだ作らない。

## 1. 一覧・所有者と由来

| ID | 実体・正となる保存先 | 所有・書込 | 読取 | 由来 |
|----|---------------------|-----------|------|------|
| T-01 | プロジェクト 1 件の index.md と参照画像 | U-02 がテンプレートから追加・修正。CMD-04 でその版を公開 | CMD-01 / CMD-02 / CMD-03 / CMD-04、生成された S-01 / S-02 / S-03 | F-01 / F-02 / F-03 / F-05 / F-10 / F-11、N-08 |
| T-02 | 能力の紹介 1 件の profile.md | U-02 が編集。CMD-04 でその版を公開 | CMD-01〜CMD-04、S-01 / S-04 / 共通ヘッダとフッタ | F-01 / F-05 / F-06 / F-10 / F-11 |
| T-03 | 成功した公開の基準。正は公開処理が確認した現行版の記録 | CMD-04 の成功処理だけが更新。U-02 は内容を手で記入しない | CMD-01〜CMD-04。画面に出さない | R-10-3 / R-10-11、N-10 |

T-01 と T-02 の関係は所有者を共有するだけで、相互に同じ内容を複製しない。T-03 は公開済み T-01 の識別と URL を参照する。T-01 の 0 件は合格、T-02 の 0 件と複数件は不合格。

## 2. 個別の契約

### T-01 プロジェクト

Markdown の YAML frontmatter は下表の欄を持ち、本文は `# ja` → `# en` → `# zh` の言語節を各 1 つ持つ。言語節の見出しは区切り用で、画面には表示しない。本文の前に説明や非公開の要点を置かない。

| 欄 | 型 | 必須・null | 制約・保存と用途 | 由来 |
|----|----|-----------|------------------|------|
| schemaVersion | integer | 必須・不可 | 1 | N-08 |
| slug | string | 必須・不可 | `^[a-z0-9-]+$`。全項目で一意、親フォルダ名と一致。公開後は不変 | R-10-2 / R-10-3 |
| kind | enum | 必須・不可 | `project` のみ。Skill と技術ノートのファイルを混在させない | R-10-2、1 周目の範囲 |
| status | enum | 必須・不可 | `published` のみ。「公開手続きの対象」の意味で、実際に公開済みかどうかは T-03 で判定する | R-10-13 |
| publishedOn | string | 必須・不可 | 実在する `YYYY-MM-DD`、実行開始の JST 日付以下。YAML の日付型への暗黙変換をせず文字列で読む。表示せず並び順に使う | R-10-2 / R-10-4、R-01-3 |
| unlisted | boolean | 任意・不可 | true の場合も詳細 URL と公開済みの照合を保ち、入口と一覧の表示・件数・採番から外す。省略時は false | R-01-5 / R-02-7 |
| cardLabel | string または object<ja,en,zh:string> | 任意・不可 | 展示、カード、挿絵つき作品の署名に表示する担当範囲。共通の文字列か三語すべての非空文字列。省略時は一覧で各言語のプロジェクト表記を使い、署名は氏名のみ | R-02-7 |
| projectUrl | string | gallery か figures があるときだけ省略可・不可 | §2 の URL 共通規則。原型の「ソースを見る」に対応するプロジェクトのソース URL | R-03-5 / R-10-9 |
| liveUrl | string | 省略可・不可 | 登録したときだけ URL 共通規則。動いている実物の URL。展示と S-03 の「実際に試す」に使う。到達できるかは検査しない | ADR-018 |
| technologies | array<string> | 必須・不可 | 1 要素以上、各要素は空でない。登録順で表示。言語により複製しない | R-10-9 |
| gallery | array<object> | 省略可・不可 | 1 枚以上。各 src は screenshot.src と同じ規則。label と caption は三語の非空文字列。指定時は screenshot を表紙に使い、要点の 1 件目の text を詳細の導入、2 件目を展示の説明に使う。figures と併用すると、詳細の並べ方は専用の部品が決め、label を画面の見出しに、caption をその文に使う。caption の「\|」は折り返してよい位置で、画面には出ない | ADR-019 / ADR-023 |
| figures | enum | 省略可・不可 | `team-memory` か `resident-portal`。gallery の枚数は順に 0 枚、4 枚と決まっていて、違えば `figures` の誤り。指定時は screenshot を表紙に使い、詳細を専用の部品で表示する。詳細の導入は一言と要点の 1 件目で、1 件目はページの説明にも使う。2 件目は展示と小さなカードの説明に使う | ADR-022 / ADR-023 |
| screenshot | object | 必須・不可 | src と alt を持つ。mobileSrc は任意。以下の 3 行 | R-10-9 / N-04 |
| screenshot.src | string | 必須・不可 | 同じ項目フォルダにある PNG / JPEG / WebP の相対パス。通常ファイルで画像として読めること。外部 URL、絶対パス、フォルダ外への移動、symlink は不可 | R-10-9 |
| screenshot.mobileSrc | string | 省略可・不可 | スマホ画面のスクリーンショット。書くなら src と同じ制約。gallery も figures も無い作品の展示で、主のスクリーンショットに重ねる飾り。代替テキストは持たない | R-10-9 / R-02-7 |
| screenshot.alt | object<ja,en,zh:string> | 全キー必須・不可 | 各言語で画像内容を説明する非空の文。3 言語で同じ画像を共有 | N-04 / R-05-3 |
| locales | object<ja,en,zh:object> | 全キー必須・不可 | 下記の名前、一言、要点。未知の言語キーは不可 | R-10-2 / R-05-1 |
| locales.{lang}.name | string | 各言語必須・不可 | 名前。行見出し・詳細見出し・題名に使う | R-03-2 / R-10-2 |
| locales.{lang}.tagline | string | 各言語必須・不可 | 一言の説明。一覧・詳細に使う | R-03-2 / R-10-2 |
| locales.{lang}.points | array<object> | 各言語必須・不可 | 2〜3 要素。各要素は label と text だけを持ち、どちらも空でない文字列。要素の数は 3 言語で同じ。1 件目の text は gallery か figures のある作品の詳細の導入に、2 件目の text は展示の説明に使う。label と 3 件目は、今はどの画面にも出ない（ADR-025） | R-10-9 / R-02-7 |
| body.{lang} | string（派生） | 各言語必須・不可 | 言語節の本文。1 つ以上の非空の文章段落。frontmatter に重複して保存しない | R-03-2 / R-10-2 |
| sourcePath | string（派生） | 必須・不可 | リポジトリ相対の `src/content/projects/{slug}/index.md`。手で書かない | R-10-3 / N-08 |
| urls.{lang} | string（派生） | 全キー必須・不可 | ja: `/library/{slug}/`、en: `/en/library/{slug}/`、zh: `/zh/library/{slug}/`。手で書かない | R-03-1 / R-05-5 |

**一覧専用の過去の作品**（ADR-020）: `src/content/archives/<slug>/index.md` に `name`（名前）、`label`（種類）、`cover`（screenshot.src と同じ制約）、`alt`（三語の代替テキスト）を置く。本文の三語は下記と同じ規則で読み、各言語の紹介として表示する。公開 URL、詳細ページ、公開日、ソース URL は持たない。既存項目の移動先には使わない。

**本文の読み方**: frontmatter の後の区切りは、行全体が `# ja` / `# en` / `# zh` のものに限る。順序違い、重複、最初の区切り前の非空文字は形式エラー。言語節の欠落または空の本文は該当言語の body の不足として報告する。例として英語の節がない場合は `body.en` に `英语正文不能为空。` を出し、ほかの言語を引き続き検査する（AC-10-2）。本文は行頭の `## ` を節の見出しとし、残りを空行で段落に分け、テキストをエスケープして表示する（ADR-021）。見出しだけで中身の無い節があれば、本文の不足として報告する。ほかの見出し・コードブロック・表・リストを別の表示部品として解釈する機能は初版に追加しない。文中の記号は文字として表示する。frontmatter と本文のどちらにもコードを実行する表現を許可しない。

**口絵**: 画面の幅いっぱいで見せる作品の画像と代替テキストは、内容ファイルに書かない。画像は `public/plates/<slug>/`、代替テキストは `src/site/plates.ts` に置く（ADR-025）。L-Kabu のヒートマップは画像を持たず、架空の銘柄別の件数を `src/site/heatmap.ts` に置く（ADR-026）。

**画像**: 原画像の幅・高さはデコード結果から得る。画像を参照する欄にサイズを重複して手入力しない。16:9 の原型のフレーム内に全体を収め、縦横比を保つ。原画像の縦横比自体は必須条件にしない。公開用には build が参照画像だけを取り込み、レスポンシブな寸法を出す（N-01 / N-04）。主のスクリーンショットは幅 640、960、1280（原画像がそれより小さければ原画像の幅）の WebP を `/media/{slug}-{幅}.webp` に、スマホ画面は幅 360 までの WebP を `/media/{slug}-mobile.webp` に出す。

**0 件・多件・ソート**: `src/content/model.ts` の `featured` に識別名がある項目を、書いた順に先頭へ置く。残りは公開日の降順、同日はその言語の名前の昇順に並べる。S-02 は `featured` の項目を展示、残りを小さなカードにする。`featured` の項目が 2 件に満たないときは、残りの先頭から 2 件になるまで展示に補う。S-01 は先頭 2 件を展示にする。`unlisted` の項目は `featured` にあっても出さない（ADR-025）。同名・同日なら slug の ASCII 昇順で結果を確定する。名前の比較は `Intl.Collator` に言語 ja / en / zh-Hans と numeric false、sensitivity variant を指定し、ローカルと CI で同じ Node 実行環境を使う。公開日は表示しない。

### T-02 能力の紹介（履歴と資格）

`src/content/profile.md` の YAML frontmatter に保存する。本文は不要で、非空の本文を置いたら形式エラー。プロジェクトと同じ欄を別に置いて整合を取る仕組みは作らない。

| 欄 | 型 | 必須・null | 制約・用途 | 由来 |
|----|----|-----------|------------|------|
| schemaVersion | integer | 必須・不可 | 1 | N-08 |
| displayName | string | 必須・不可 | 本名のローマ字表記。原型の表示名と対応。本人が表記を確認する | R-06-2 / R-10-10、ADR-007 |
| locales | object<ja,en,zh:object> | 全キー必須・不可 | 各値は role だけを持つ | R-05-3 / R-10-10 |
| locales.{lang}.role | string | 各言語必須・不可 | 開発者としての位置づけの一文 | R-06-1 / R-10-10 |
| skills | array<string> | 必須・不可 | 1 要素以上。各要素は非空、登録順、三語共通の技術名。2026-12-12 から画面には出さない（ADR-017） | R-10-10 |
| history | array<object> | 省略可・不可 | 省略は空と同じ。登録順に S-04 の年表へ出す。各要素は period / locales と任意の project | ADR-017 |
| history[].period | string | 各要素必須・不可 | 表示用の期間（例 `2026.10 –`）。「–」か「-」で終わると今も続く行として扱う | ADR-017 |
| history[].project | string | 省略可・不可 | 関連する作品の slug。一覧に載る作品を指定し、年表から同じ言語の詳細に直接リンクする | F-06 |
| history[].locales.{lang} | object | 全言語必須・不可 | title（所属・名前）、text（一言）は必須で非空。note（短い札）は省略可、書くなら非空 | ADR-017 |
| credentials | array<object> | 省略可・不可 | 省略は空と同じ。登録順、表彰状のある件は最後に出す。各要素は mark / badge / certificate / planned / locales だけ | ADR-017 |
| credentials[].mark / badge / certificate | string | どれか 1 つだけ必須 | mark は 4 文字以内の印の文字。badge（公式の画像）と certificate（表彰状の画像）は `/credentials/` の下の PNG / JPEG / WebP で、`public/` に実在し、拡張子と中身の形式が一致すること。symlink 不可。幅と高さを検査で読む | ADR-017 |
| credentials[].planned | boolean | 省略可 | true で取得予定。点線の印で出す | ADR-017 |
| credentials[].locales.{lang} | object | 全言語必須・不可 | name（資格名）、status（取得済み・予定などの状態）、どちらも非空 | ADR-017 |
| links | object | 必須・不可 | 次の 6 種の欄だけを持つ | R-06-3 |
| links.github | string | 必須・不可 | URL 共通規則。GitHub へのリンク | R-10-10 |
| links.linkedin | string | 省略可・不可 | 登録したときだけ URL 共通規則。最大 1 件 | R-06-3 |
| links.email | string | 省略可・不可 | `mailto:` の後に 1 宛先。空でない local-part と domain、改行・複数宛先・query は不可 | R-06-3 |
| links.platforms | array<object> | 必須・不可 | 0 件可。複数の技術プラットフォーム、登録順。各要素は label / url だけ | R-06-3 / AC-06-3 |
| links.platforms[].label | string または object<ja,en,zh:string> | 各要素必須・不可 | 外部サイト名。共通の文字列か三語すべての非空文字列 | F-06 |
| links.platforms[].url | string | 各要素必須・不可 | URL 共通規則 | R-06-3 |
| links.resume | string | 省略可・不可 | 登録したときだけ URL 共通規則。最大 1 件 | R-06-3 |

**外部リンクの表示順と抽出**: 紹介の行は GitHub → LinkedIn → メール → 技術プラットフォームの登録順。web 履歴書は行に複製せず主リンクに出す。共通連絡先は同じ links から GitHub → LinkedIn → メールの部分集合を出す。未登録なら行・ボタン自体を出さない。メールのラベルは ja「メール」/ en「Email」/ zh「邮箱」、サービスのブランド名は共通。

**URL 共通規則**: trim した文字列を絶対 URL として解析でき、scheme が http または https、host が非空であること。ユーザー名・パスワードと制御文字を含めない。空、null、相対 URL、javascript / data / file の scheme は受け付けない。リンク先の稼働状況や実在する本人のアカウントかどうかは自動巡回せず、本人が公開前に確認する。

### T-03 公開基準

CMD-04 が成功した公開から作る小さな JSON の記録。`.local/published-baseline.json` はローカル・CI が検査時に読むコピーであり、現行の成功版に対応すると確認したものだけを使う。取得先、認証、同期、公開後の保存と復元は [実行環境設計書 §4](./06-infrastructure.md#4-公開基準-t-03) に従う。

| 欄 | 型 | 必須・null | 制約・意味 | 由来 |
|----|----|-----------|------------|------|
| schemaVersion | integer | 必須・不可 | 1 | N-08 / N-10 |
| siteKey | string | 必須・不可 | 実行環境が付ける非空のサイト識別。対象リポジトリ・公開先と一致するかを確認する | N-10 |
| state | enum | 必須・不可 | `initial` または `published`。取得失敗を initial にしない | R-10-11 / N-10 |
| deploymentId | string | 必須・初回だけ可 | published は確認済みの公開版の非空識別。initial は null | N-10 |
| sourceCommit | string | 必須・初回だけ可 | published は実際に公開した完全な Git object ID。initial は null。存在と対応を実行環境が確認 | R-10-3 / N-10 |
| publishedAt | string | 必須・初回だけ可 | published は確認した公開時刻（UTC の RFC 3339、ミリ秒までの `YYYY-MM-DDTHH:mm:ss.sssZ`）。initial は null | N-10 |
| entries | array<object> | 必須・不可 | initial は空。published は 0 件以上。slug 昇順、slug と sourcePath がそれぞれ一意 | R-10-3 |
| entries[].slug | string | 各要素必須・不可 | 実際の成功版に含まれる T-01.slug | R-10-3 |
| entries[].sourcePath | string | 各要素必須・不可 | 成功版のリポジトリ相対パス。`src/content/projects/{slug}/index.md` | R-10-3 |
| entries[].urls | object<ja,en,zh:string> | 全キー必須・不可 | T-01 の三語の相対 URL と同じ。公開日の並び順に依存しない | R-03-1 / R-10-3 |

**不変条件**:

1. initial と空の entries を作れるのは、公開実績がないと実行環境が確認できたときだけ。
2. published で項目が 0 件でも `state=published` と公開版の識別を保持する。空配列だけで初回と判定しない。
3. T-03 の各 entry は現在の T-01 に同じ sourcePath / slug / urls で存在しなければならない。消失、改名、URL 変更は E-CONTENT。新規 T-01 はこの集合に追加できる。
4. 既存 T-01 の名前・一言・本文・画像・技術・プロジェクトのリンクを直しても、識別と URL が変わらなければ受け付ける。
5. 公開失敗や成否不明では新しい基準を成功扱いで保存しない。取得不能、形式不正、別サイト、現行版との対応を確認できないコピーは E-BASELINE。基準を黙って生成し直して検査を通さない。
6. T-03 に表示名、メール、本文、秘密の値は入れない。訪問者のブラウザへ渡さず、`dist/` に含めない。

初回の形は次のとおり。実行環境が未公開を確認したときだけ生成するもので、検査に失敗したときに人が作って代用するファイルではない。

```json
{
  "schemaVersion": 1,
  "siteKey": "example/L-homepage:pages-project-id",
  "state": "initial",
  "deploymentId": null,
  "sourceCommit": null,
  "publishedAt": null,
  "entries": []
}
```

## 3. 形式例（公開用の実データではない）

次は構造を示す例。実際の紹介、日付、リンク、画像は本人の事実に合わせて用意する。例をそのまま公開ディレクトリに作成しない。

````markdown
---
schemaVersion: 1
slug: sample-project
kind: project
status: published
publishedOn: "2026-12-07"
projectUrl: https://example.org/source
technologies:
  - TypeScript
screenshot:
  src: ./screenshot.webp
  alt:
    ja: サンプルの入口の画面
    en: The sample entry screen
    zh: 示例的首页画面
locales:
  ja:
    name: サンプル
    tagline: 保存形式を説明する例です。
    points:
      - { label: 用途, text: 保存形式を示す }
      - { label: 言語, text: 三語で同じ個数を書く }
  en:
    name: Sample
    tagline: An example of the storage format.
    points:
      - { label: Purpose, text: Shows the storage format }
      - { label: Languages, text: The same number in all three }
  zh:
    name: 示例
    tagline: 用于说明保存格式的例子。
    points:
      - { label: 用途, text: 说明保存格式 }
      - { label: 语言, text: 三种语言条数相同 }
---
# ja
ここに本人が確認した日本語の段落を書きます。

# en
Write the reviewed English paragraphs here.

# zh
这里填写确认过的中文段落。
````

## 4. 状態遷移・保持・失敗

ファイルの `status=published` は掲載対象を示すだけで、下書き・承認待ちの状態を保存しない。手元にあるファイルと、現在公開中の版は別のスナップショット。

```mermaid
stateDiagram-v2
  state "ファイル未登録" as Absent
  state "掲載対象・公開実績なし" as New
  state "公開実績あり" as Live
  Absent --> New: U-02 がテンプレートから内容を作る
  New --> Live: CMD-04 成功・T-03 更新
  New --> Absent: 公開前の取り消し
  Live --> Live: 同じ識別で編集・CMD-04 成功
```

| 対象・遷移 | 操作・利用者 | ガード・失敗時 |
|------------|--------------|----------------|
| T-01 未登録 → 掲載対象 | U-02 のエディタ操作、CMD-01 で検査 | 全必須欄と参照がそろう。失敗は E-CONTENT、公開は変わらない |
| T-01 掲載対象 → 公開実績あり | CMD-04、U-02 の push と CI | 全検査・生成・公開成功。成功後に T-03 に追加 |
| T-01 公開前の取り消し | U-02 のファイル削除 | T-03 にないこと。公開済みなら拒否 |
| T-01 公開実績あり → 同じ識別の修正 | U-02 のエディタ操作 → CMD-03 → CMD-04 | T-03 との識別・URL が同じ。型と内容に合格 |
| T-02 未配置 → 登録・修正 | U-02 のエディタ操作、CMD-01 で検査 | 必ず 1 件、必須欄がそろう。未配置・複数・不正値は E-CONTENT |
| T-02 登録済み → 公開版更新 | CMD-04 | T-01 と同じ全体公開。紹介だけ変更しても別の手続きにしない |
| T-03 初回基準 → 成功基準 → 次の成功基準 | CMD-04 の成功処理だけ | 対象の公開を確認できたときのみ。失敗・不明なら保持して照会する |

T-02 の登録・修正は未配置 → 登録済み → 公開版ありの順で、公開版ありの修正は自己遷移。T-03 は initial → published → published だけを保存し、published から initial へ戻さない。構造が不正なファイルを公開の状態の 1 つとして保存しない。

```mermaid
stateDiagram-v2
  state "T-02: 未配置" as MissingProfile
  state "T-02: 登録済み" as RegisteredProfile
  state "T-02: 公開版あり" as PublishedProfile
  MissingProfile --> RegisteredProfile: U-02 が配置・CMD-01 合格
  RegisteredProfile --> PublishedProfile: CMD-04 成功
  PublishedProfile --> PublishedProfile: U-02 が修正・CMD-04 成功
```

```mermaid
stateDiagram-v2
  initial --> published: CMD-04 初回の公開成功を確認
  published --> published: CMD-04 次の公開成功を確認
```

| 対象 | 個人情報 | 保持・削除 | 根拠 |
|------|----------|-----------|------|
| T-01 / 参照画像 | 内容に本人が公開した情報が入り得る。訪問者の情報を集めない | ソースと Git 履歴で保持。初版は公開済みを削除しない。画像を差し替えたときも履歴は残る | N-08 / N-09、R-10-14 |
| T-02 | 本人の表示名、公開リンク、登録したメール、履歴（学歴・職歴）と資格。写真の欄はない | 現行ファイルと Git 履歴で保持。任意リンクはキーの削除で次の成功版から非表示 | R-06-3 / R-06-4、N-08 / N-09 |
| T-03 | 個人情報・秘密の値なし | 現行の成功基準を次の成功まで保持。ローカルコピーは再取得で置換できる。失敗を理由に基準を消さない。成功版のソースから内容を再構成できる | N-08 / N-10 |
| 非公開要点 | 本人の非公開の下書き | 公開リポジトリの外で本人が管理。サイトの保持対象ではない | ADR-005 / N-06 |

## 5. 制約と失敗の対応

| 検査 | 対象・規則 | 04-commands.md の診断・処置 |
|------|-----------|----------------------------|
| 読取・解析 | 全ファイル、YAML / JSON、重複キー、本文の区切り | `$file` / `$format` の E-CONTENT。ほかのファイルを続けて検査 |
| 型・schemaVersion・未知欄 | T-01 / T-02 | 該当欄の E-CONTENT、`字段类型不正确，应为 {expectedType}。` |
| 三語必須 | T-01.locales / body / screenshot.alt、T-02.locales、R-05-3 / R-10-2 / R-10-10 | 欠けた言語と欄を E-CONTENT で示す。日本語の代替なし |
| 識別・参照 | T-01.slug / sourcePath / urls と T-03、R-10-3 | 識別名重複、変更・削除の E-CONTENT |
| 日付 | T-01.publishedOn、R-10-4 | 日付の E-CONTENT。公開日は画面に出さない |
| 画像・技術・URL | T-01、R-10-9 | 対応する E-CONTENT。画像へのパスを欄として報告 |
| 紹介の数・必須・任意リンク | T-02、R-10-10 / R-06-3 | 紹介 1 件、非空、リンクの E-CONTENT |
| 下書き・未対応種類・公開終了 | T-01.status / kind、R-10-13、今回の範囲 | コマンド体系にある 3 種の拒否メッセージ |
| 公開基準の型・真正性・現行版との一致 | T-03、R-10-3 / N-10 | E-BASELINE。空集合に読み替えない |
| 内容の真実性・三語の意味・スクリーンショットの権利 | 本人の内容、R-10-14 | 機械で断定しない。本人の公開前確認 |

欄の診断パスは `slug`、`publishedOn`、`locales.en.name`、`body.en`、`screenshot.alt.zh`、`links.platforms[0].url` のように本書の欄へ対応させる。構造を読めない入力に対して、その配下の必須欄の不足を推測しない。1 件だけで全検査を止めない（R-10-11）。

## 6. 画面・手続きへのトレース

| 表示・操作 | 元の値・計算 | 要件 |
|-----------|-------------|------|
| S-01.E-02 / S-04.E-02、共通著作権 | T-02.displayName。著作権の年は UI の表示値として原型から移植 | F-01 / F-06 |
| S-01.E-03 / S-04.E-02 | T-02.locales.{lang}.role | F-01 / F-06 |
| S-01.E-09 / S-02.E-03 / S-02.E-07 と件数・空の表示 | T-01 の並び順、locales.{lang}.name / tagline / points の 2 件目、cardLabel、screenshot（mobileSrc を含む）、口絵、urls | F-02 / R-02-7 |
| S-03.E-02〜E-09 / E-12、展示の「実際に試す」 | T-01.kind / locales / body / screenshot / technologies / projectUrl / liveUrl | F-03 |
| S-04.E-10 | T-02.history、登録順。period の末尾で塗り分け | F-06 |
| S-04.E-12 | T-02.credentials、登録順で表彰状のある件を最後 | F-06 |
| C.E-09 / S-04.E-06 / S-04.E-07 | T-02.links を本書の順序と表示条件で抽出 | F-06 |
| C.E-05 と全内部リンク | 固定言語集合 ja / en / zh、現在の言語、T-01.urls と 03-screens.md の画面ルート | F-05 |
| サイト名、入口の説明、各固定ラベル | 原型の `UI` と ADR-009。アプリの固定文言として三語を移植し、項目と紹介に複製しない | F-01 / F-05 / N-05 |
| 項目名の L- の色と入口の差し替え | T-01.locales.{lang}.name が L- で始まるか、現在の hover / focus | F-01 / N-05 |
| CMD-01〜CMD-03 | T-01 / T-02 / T-03 の共通検査と生成 | F-10 / F-11 |
| CMD-04 | 同じ型と規則、成功後だけ T-03 を更新 | F-10 / N-10 |

検証設計段では、全必須欄・三語欠落・空文字・不正型・日付・相対パスの逸脱・画像・0 件・複数件・公開済み識別名の保護・基準の不正と初回判定を TC- にする。型の完了と検査の実装完了は別であり、本段で実データの公開・コマンドの実行合格を宣言しない。

### 確認した資料（2026-12-07）

- [Astro の Markdown](https://docs.astro.build/en/guides/markdown-content/): frontmatter と raw body を別に取得できる。本文の三語の区切りは本プロジェクト独自の保存規則で、Astro の既成機能と見なさない。
- [Astro の content collections](https://docs.astro.build/en/guides/content-collections/): ローカルの Markdown の列挙と構造検査。全エラーの集約と公開基準の照合はプロジェクト側の責務。
- [Astro の画像](https://docs.astro.build/en/guides/images/): プロジェクトの画像をビルドで扱うための資料。設定と具体的な API の利用は実装時に再確認する。
- [Intl.Collator の引数](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/Collator/Collator): 言語と numeric / sensitivity を指定した名前の比較。
