# Spec: L-ibrary（1 周目）

## Objective

日本の技術記事や応募書類から来た訪問者が、運営者と成果物を知り、同じ成果物を日本語・英語・中国語で読めるようにする。運営者は、サイト自身を最初のプロジェクトとして追加し、同じ検査を本機プレビューと本番公開で通す。対象は F-01、F-02 の一覧、F-03 のプロジェクト詳細、F-05、F-06、F-10 のプロジェクトと紹介、F-11。範囲の正は [設計索引](docs/design/README.md)。

## Design Documents

| 文書 | 正となる内容 |
|---|---|
| [要求定義書](docs/design/01-request.md) | 目的・利用者・ジャーニー・制約（P- / U- / J-） |
| [要件定義書](docs/design/02-requirements.md) | 機能・規則・受入基準・数値目標（F- / R- / AC- / N-） |
| [画面設計書](docs/design/03-screens.md) とタグ `mock-agreed` | 画面・状態・言語・合意済みの見た目（S- / E-） |
| [コマンド体系](docs/design/04-commands.md) | 運営者が実行する手続き・終了コード（CMD-） |
| [データモデル](docs/design/05-data-model.md) | 内容の型、公開済み URL の不変条件（T-） |
| [実行環境設計書](docs/design/06-infrastructure.md) | 環境、配信権限、公開処理と回復（ENV-） |
| [検証設計書](docs/design/07-verification.md) | 自動試験、ブラウザ比較、本番公開の判定（TC-） |

## Tech Stack

Astro の静的出力、TypeScript、操作のある部品に React、Tailwind CSS、Git 管理の Markdown と画像。Node.js と npm、GitHub Actions、Cloudflare Pages の Direct Upload を用いる。正確な版は互換性と公式資料を確認した土台作成時にロックファイルと要求定義書 §6 に記録する。

## Commands

| コマンド | 使える段階 | 用途 |
|---|---|---|
| `npm ci` | 土台作成後 | ロックした依存の再現 |
| `npm run test:unit` | 単体テストを実装後 | 入力の型・派生値・公開基準の不変条件 |
| `npm run test:integration` | 結合テストを実装後 | 内容・生成・プレビュー・公開判断を隔離環境で検証 |
| `npm run content:check` | 内容検査を実装し、公開基準の設定後 | 公開内容だけを検査 |
| `npm run build` | 静的生成を実装し、公開基準の設定後 | 内容と型の検査、本番成果物の生成 |
| `npm run preview` | 本機プレビューを実装後 | 同じ検査と生成を通した loopback 配信 |
| `npm run preview -- --local` | 一時プレビュー | HEAD に対する検査と一時生成。L-home は公開版を優先（ADR-019） |
| `git push origin main` | 実行環境を設定し、運営者が公開を確認後 | CMD-04 の自動公開 |

ブラウザ試験、Lighthouse、本番の疎通確認は検証設計書の手順で実行する。土台ができるまでは文書の整合確認と `git diff --check` を使う。

## Project Structure

| パス | 役割 |
|---|---|
| `src/` | Astro のページ・共通部品と TypeScript の検査・生成処理 |
| `src/content/`、`templates/` | T-01 と T-02 の公開用ファイル、コピー用テンプレート |
| `tests/` | 単体・結合ケースと隔離した検証入力 |
| `.github/workflows/` | `main` の検査・公開 |
| `.local/`、`dist/` | 実行時の公開基準コピーと生成物。Git 管理の対象外 |
| `docs/design/`、`docs/decisions/` | 実装が参照する合意済みの設計と選択理由 |

## Code Style

公開用データには T-01〜T-03 の型と欄名を使う。処理の識別子は英語。期待する値と副作用を明示し、内容の検査・URL の生成規則を呼出先ごとに複製しない。運営者向けの CLI 診断は CMD-01〜CMD-04、サイトの UI は承認済み原型に合わせる。

## Testing Strategy

TC-01〜48 を対象にする。型・入力境界は単体テスト、ファイルから配信前までの流れは結合テスト、画面操作・外観・実際の配信は実ブラウザと本番の疎通確認で判定する。検証用の入力・資格情報なしの固定応答は ENV-02 に置く。N-01〜N-10 の判定を [検証設計書 §3](docs/design/07-verification.md#3-非機能要件と原型の一致) に揃える。

## Boundaries

- 実装・検証の対象は設計索引の 1 周目。画面の正はタグ `mock-agreed`、運営者が入力する内容の正は Git 管理の実データ。
- 公開内容と連絡先は運営者の確認を経て公開する。合意済みの画面、URL、公開条件に変更が必要な場合は設計に戻して合意する。
- 公開ソースと成果物から原稿の要点、資格情報、T-03、検証用のダミーデータを除く。

## Success Criteria

- 訪問経路の TC-01〜21 と TC-36〜37 を通し、三語で入口・一覧・詳細・紹介を読めることを確認する。
- 内容を 1 か所に追加する経路の TC-22〜32、TC-34〜35、TC-38 を通し、URL の維持、三語の生成、失敗時に公開を送らないこと、プレビューの分離を確かめる。
- 環境と品質の TC-33、TC-39〜48 を通し、初回のプロジェクトを本番 URL で閲覧できることと公開コミットが一致することを確認する。

## Release Inputs

公開リポジトリと Cloudflare Pages プロジェクトの設定、本人が確認した紹介・連絡先、最初のプロジェクトの三語の説明と実画面の画像が初回公開に必要。
