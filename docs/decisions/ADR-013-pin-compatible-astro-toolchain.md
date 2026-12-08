# ADR-013: 1 周目の静的 Astro の依存をロックする

## Status
Accepted

## Date
2026-12-07

## Context
ADR-006、ADR-012 に沿って、本機と CI で同じ静的成果物を生成する。依存の正は `package-lock.json`。

## Decision
- Node.js 26.14.0 LTS と npm 11.21.3 を使用する。Astro 7.4.14、Astro React 統合 7.1.9、React 19.3.1、Tailwind CSS 4.3.5、Wrangler 4.171.1 を対応する安定版で採用した。
- TypeScript 6.0.3 を使用する。`@astrojs/check` 0.9.12 の peer dependencies は TypeScript 5 と 6 に対応する。
- 原型の Shippori Mincho と Zen Kaku Gothic New は Fontsource から取り込み、サイト自身が配信する。Markdown の単一 frontmatter と画像検査には YAML と Sharp を使用する。
- フォントは生成する内容に使う Unicode 範囲を配信する。連絡先は React の静的出力とブラウザの開閉操作を使う。項目のスクリーンショットは先に描画し、登場のための待ち時間を置かない（N-01）。
- 新規プロジェクトの作成時は Wrangler の Workers への自動委譲を明示的に外し、Cloudflare Pages のプロジェクトを作成した。既存の同プロジェクトには Pages Direct Upload を使用する。

## Alternatives Considered
- TypeScript 7.0.2: レジストリの最新の安定版だったが、採用時点で Astro の検査ツールが対応する範囲外。
- ブラウザで Google Fonts を参照する方式: 原型に利用した方式。公開版は作成者が管理する静的配信にフォントも含める。

## Consequences
- build は公開用プロジェクト設定と読み取りトークンを使用する。テストは同じ内容と生成コードを隔離して検証できる。
- 依存・ランタイムと設定を選んだ資料:
  - [Node.js の配布一覧](https://nodejs.org/dist/index.json)、[Astro の安定版](https://docs.astro.build/en/upgrade-astro/)、[Astro の React 統合](https://docs.astro.build/en/guides/integrations-guide/react/)
  - [Astro の Tailwind 設定](https://docs.astro.build/en/guides/styling/#tailwind)、[Fontsource の読み込み方](https://fontsource.org/docs/getting-started/install)
  - [npm レジストリの Astro Check メタデータ](https://registry.npmjs.org/@astrojs/check/0.9.12)、[YAML 1.2 のパース](https://eemeli.org/yaml/#parse-options)、[Sharp の画像操作](https://sharp.pixelplumbing.com/api-operation/)
  - [TypeScript の JSX 設定](https://www.typescriptlang.org/tsconfig/#jsxImportSource)、[React コンポーネントの静的出力](https://docs.astro.build/en/guides/framework-components/#hydrating-interactive-components)
  - [Pages のコマンド](https://developers.cloudflare.com/workers/wrangler/commands/pages/)、[Actions checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1)、[setup-node v7.1.0](https://github.com/actions/setup-node/releases/tag/v7.1.0)
