import type { Localized } from "../content/model.ts";

export const hindsightUrl = "https://github.com/hindsightai/hindsight";

interface Named { name: string; text: string }
interface Answer { label: string; answer: string; basis: string }
interface TeamMemoryCopy {
  upstream: string;
  /** ローカル環境の構成図。public/diagrams/ の言語別のページを開く */
  diagram: { open: string; alt: string };
  /** 4 枚の絵に付ける見出しと短い文。3 枚目が本人の担当 */
  story: { title: string; mine: string; scenes: [Named, Named, Named, Named] };
  /** 設計の 3 点。絵を 1 枚ずつ付ける */
  choices: { title: string; items: [Named, Named, Named] };
  example: { title: string; note: string; who: string; question: string; before: Answer; after: Answer };
  /** まだ実装していない通知の見本 */
  idea: { channel: string; notice: string; sides: [Named, Named]; caption: string };
}

/** Team Memory の詳細で、絵に付ける文と例。文章は本文（index.md）に書く。例はすべて架空。「|」は折り返してよい位置で、画面には出ない（Phrases.astro）。公開用の書体に入れるため scripts/fonts.ts も読む */
export const teamMemory: Localized<TeamMemoryCopy> = {
  ja: {
    upstream: "Hindsight を GitHub で見る",
    diagram: { open: "ローカル環境の構成図を開く", alt: "ローカル環境の構成図。Claude Code のフックと MCP サーバーが API につながり、記憶は PostgreSQL に保存される。" },
    story: {
      title: "なぜずれるのか、|どうそろえるか", mine: "担当した改修",
      scenes: [
        { name: "はじめは同じ", text: "同じリポジトリと|ドキュメントを|見ています。" },
        { name: "少しずつずれる", text: "AI と話す内容は|人それぞれ。|ドキュメントも|古くなります。" },
        { name: "整理してそろえる", text: "決めた理由や|試した方法を選び、|チームの記憶に|まとめます。" },
        { name: "同じ背景を使える", text: "次の開発では、|誰の AI でも|同じ背景を|参照できます。" },
      ],
    },
    choices: {
      title: "工夫したこと",
      items: [
        { name: "すべては|共有しない", text: "個人の記録は|そのまま渡さず、|整理した内容だけを|共有します。" },
        { name: "判断の根拠を|大切にする", text: "AI の推測より、|Commit、PR、|人のコメントを|優先します。" },
        { name: "古い情報を|使い続けない", text: "内容が|食い違ったら、|新しい情報を|優先します。" },
      ],
    },
    example: {
      title: "チームの記憶は|どう更新される？", note: "説明用の架空の例です。",
      who: "B さん", question: "「この API、|キャッシュで|速くできる？」",
      before: { label: "更新前", answer: "はい、|その予定です。", basis: "古い計画のまま" },
      after: { label: "更新後", answer: "前に試して、|やめています。", basis: "A さんの |PR #128 を|反映" },
    },
    idea: {
      channel: "#dev-team", notice: "記憶の食い違いが見つかりました",
      sides: [{ name: "A さんの記憶", text: "キャッシュは使わない" }, { name: "B さんの記憶", text: "キャッシュを使う予定" }],
      caption: "構想を説明するための架空の例です。",
    },
  },
  en: {
    upstream: "View Hindsight on GitHub",
    diagram: { open: "See the local setup", alt: "Diagram of the local setup. Hooks and an MCP server connect Claude Code to the API, and memories are stored in PostgreSQL." },
    story: {
      title: "Why context drifts, and how we realign it", mine: "What I changed",
      scenes: [
        { name: "Same start", text: "Everyone sees the same repository and docs." },
        { name: "Slowly drifting apart", text: "Everyone’s chats with AI differ, and the docs get old." },
        { name: "Sort and realign", text: "Pick out the reasons and past attempts, and keep them as team memory." },
        { name: "Shared background", text: "Next time, everyone’s AI can draw on the same background." },
      ],
    },
    choices: {
      title: "Design choices",
      items: [
        { name: "Don’t share everything", text: "Personal records are not passed on as they are. Only sorted content is shared." },
        { name: "Trust records over guesses", text: "Commits, PRs and human comments come before AI guesses." },
        { name: "Don’t hold on to old information", text: "When two versions disagree, the newer one wins." },
      ],
    },
    example: {
      title: "How team memory is updated", note: "A made-up example.",
      who: "B", question: "“Could caching make this API faster?”",
      before: { label: "Before", answer: "Yes, that’s the plan.", basis: "Still on the old plan" },
      after: { label: "After", answer: "We tried it and dropped it.", basis: "Now includes A’s PR #128" },
    },
    idea: {
      channel: "#dev-team", notice: "Two memories disagree",
      sides: [{ name: "A’s memory", text: "We don’t use caching" }, { name: "B’s memory", text: "Caching is planned" }],
      caption: "A made-up example to explain the idea.",
    },
  },
  zh: {
    upstream: "在 GitHub 查看 Hindsight",
    diagram: { open: "打开本机架构图", alt: "本机架构图。Claude Code 的钩子和 MCP 服务连到 API，记忆存进 PostgreSQL。" },
    story: {
      title: "为什么会偏移，|怎样对齐", mine: "我改造的部分",
      scenes: [
        { name: "起点相同", text: "大家看的是|同一个仓库、|同一份文档。" },
        { name: "慢慢偏移", text: "各自和 AI 聊的|内容不同，|文档也会变旧。" },
        { name: "整理对齐", text: "选出当初的理由|和试过的方案，|整理成团队记忆。" },
        { name: "背景一致", text: "下次开发时，|谁的 AI 都能|参考同样的背景。" },
      ],
    },
    choices: {
      title: "设计上的考虑",
      items: [
        { name: "不共享|全部记忆", text: "个人记录|不直接共享，|只共享|整理过的内容。" },
        { name: "重视|判断的依据", text: "比起 AI 的推测，|更看重 Commit、|PR 和人写的评论。" },
        { name: "不一直|沿用旧信息", text: "内容冲突时，|优先采用新信息。" },
      ],
    },
    example: {
      title: "团队记忆是|怎样更新的？", note: "用来说明的虚构例子。",
      who: "B", question: "“这个 API |加缓存|能变快吗？”",
      before: { label: "更新前", answer: "可以，|已经有计划。", basis: "还停留在旧计划" },
      after: { label: "更新后", answer: "之前试过，|已经放弃了。", basis: "已加入 |A 的 PR #128" },
    },
    idea: {
      channel: "#dev-team", notice: "发现两份记忆互相冲突",
      sides: [{ name: "A 的记忆", text: "不用缓存" }, { name: "B 的记忆", text: "计划使用缓存" }],
      caption: "用来说明构想的虚构例子。",
    },
  },
};
