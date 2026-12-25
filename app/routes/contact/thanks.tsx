import { createRoute } from 'honox/factory'
import ContactSent from '../../components/ContactSent'

// HyperForm の「リダイレクトURL」に設定する送信完了ページ。
export default createRoute((c) =>
  c.render(
    <main id="main" class="mx-auto max-w-3xl px-4 py-10">
      <p class="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-brand-600 dark:text-brand-300">
        Contact
      </p>
      <h1 class="mb-6 text-3xl font-extrabold tracking-tight text-gray-900 dark:text-gray-50">
        お問い合わせ
      </h1>
      <ContactSent />
      <p class="mt-8 text-sm text-gray-500 dark:text-gray-400">
        <a href="/" class="text-brand-700 underline hover:text-brand-800 dark:text-brand-300 dark:hover:text-brand-200">
          トップページへ戻る
        </a>
      </p>
    </main>,
    { title: '送信完了', description: 'お問い合わせを送信しました。', noindex: true }
  )
)
