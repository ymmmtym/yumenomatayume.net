import { createRoute } from 'honox/factory'
import { SkillCard } from '../components/SkillCard'
import { skills } from '../data/skills'
import { buildProfilePage } from '../utils/structuredData'

const sectionTitle = 'mb-6 flex items-center gap-2 border-b border-gray-200 pb-3 text-2xl font-bold tracking-tight text-gray-900 dark:border-gray-800 dark:text-gray-50'
const cardClass = 'rounded-xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-800 dark:bg-gray-900/60'

export default createRoute(async (c) => {
  return c.render(
    <main id="main" class="mx-auto max-w-3xl px-4 py-10">
      <div class="mb-12">
        <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600 dark:text-brand-300">About</p>
        <h1 class="mb-4 text-4xl font-extrabold tracking-tight md:text-5xl">yumenomatayume</h1>
        <p class="text-lg text-gray-600 dark:text-gray-300">SRE / Infrastructure Engineer</p>
      </div>

      <section class="mb-12">
        <h2 class={sectionTitle}>
          <span aria-hidden="true">💬</span> このサイトについて
        </h2>
        <p class="mb-4 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          AWS・Kubernetes を中心に、自宅ラボと実務で検証したインフラ・クラウド・開発環境の知見を、
          手順と結果つきで公開する技術ブログです。同じ課題にぶつかった人が、もう一度同じところで
          止まらずに済むように、実際に試した内容と結果をまとめています。
        </p>
        <p class="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          扱うテーマは、Kubernetes・コンテナ、AWS や Cloudflare などのクラウド、自宅ラボのネットワーク、
          CLI や開発環境の設定などです。エラーに遭遇したときの対処も、発生環境と原因を添えて残しています。
        </p>
      </section>

      <section class="mb-12">
        <h2 class={sectionTitle}>
          <span aria-hidden="true">✍️</span> 執筆・検証ポリシー
        </h2>
        <ul class="list-inside list-disc space-y-2 text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          <li>記事の内容は、可能な限り自分の環境で実行して確認した結果に基づいて書いています。</li>
          <li>生成 AI は下書き・構成の整理・校正に限定し、公開前に本人が内容を確認・検証します。</li>
          <li>コマンドや設定を載せるときは、実行環境（OS・バージョン）をあわせて明記します。</li>
          <li>更新日は、本文を実際に変更したときだけ更新します。</li>
          <li>一次情報（公式ドキュメント・リリースノート）を優先し、参照元をリンクします。</li>
        </ul>
      </section>

      <section class="mb-12">
        <h2 class={sectionTitle}>
          <span aria-hidden="true">🧭</span> Websidian の位置づけ
        </h2>
        <p class="text-lg leading-relaxed text-gray-700 dark:text-gray-300">
          <a href="https://websidian.yumenomatayume.net/" target="_blank" rel="noopener noreferrer" class="text-brand-600 underline decoration-brand-300 underline-offset-2 dark:text-brand-300">Websidian</a>
          は、日々の調査メモを置いている個人ノートです。断片的な記録を含むため、
          このブログでは検証済みの内容を記事としてまとめて公開しています。
        </p>
      </section>

      <section class="mb-12">
        <h2 class={sectionTitle}>
          <span aria-hidden="true">💼</span> 経歴
        </h2>
        <div class="space-y-5">
          <div class={cardClass}>
            <div class="mb-2 text-sm font-medium text-brand-600 dark:text-brand-300">2023 - 現在</div>
            <h3 class="mb-3 text-xl font-bold text-gray-900 dark:text-gray-100">SRE / Infrastructure Engineer</h3>
            <ul class="list-inside list-disc space-y-1 text-gray-700 dark:text-gray-300">
              <li>AWS環境の構築・運用</li>
              <li>Kubernetes環境の構築・運用</li>
              <li>CI/CDパイプラインの構築</li>
            </ul>
          </div>
          <div class={cardClass}>
            <div class="mb-2 text-sm font-medium text-brand-600 dark:text-brand-300">2018 - 2023</div>
            <h3 class="mb-3 text-xl font-bold text-gray-900 dark:text-gray-100">Infrastructure Engineer</h3>
            <ul class="list-inside list-disc space-y-1 text-gray-700 dark:text-gray-300">
              <li>クラウド基盤の構築</li>
              <li>ネットワーク設計</li>
              <li>データセンター作業</li>
            </ul>
          </div>
        </div>
      </section>

      <section class="mb-12">
        <h2 class={sectionTitle}>
          <span aria-hidden="true">🤘</span> スキル
        </h2>
        <div class="grid grid-cols-2 gap-4 md:grid-cols-3">
          {skills.map(skill => <SkillCard skill={skill} key={skill.name} />)}
        </div>
      </section>

      <section>
        <h2 class={sectionTitle}>
          <span aria-hidden="true">✉️</span> お問い合わせ
        </h2>
        <p class="mb-4 text-lg text-gray-700 dark:text-gray-300">
          記事の内容についての質問や指摘は、
          <a href="/contact" class="text-brand-600 underline decoration-brand-300 underline-offset-2 dark:text-brand-300">お問い合わせフォーム</a>
          からお願いします。
        </p>
        <p class="text-sm text-gray-500 dark:text-gray-400">
          個人を特定できる情報は掲載していません。
        </p>
      </section>
    </main>,
    {
      title: 'About',
      description: 'yumenomatayume のプロフィール、発信テーマ、執筆・検証ポリシーをまとめています。',
      structuredData: buildProfilePage({
        url: 'https://yumenomatayume.net/about',
        name: 'yumenomatayume',
        description: 'SRE / Infrastructure Engineer。AWS・Kubernetes を中心に、自宅ラボと実務で検証した知見を発信しています。',
      }),
    }
  )
})
