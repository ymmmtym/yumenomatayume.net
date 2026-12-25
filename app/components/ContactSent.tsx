export default function ContactSent() {
  return (
    <div
      role="status"
      class="rounded-xl border border-green-200 bg-green-50 p-6 dark:border-green-900 dark:bg-green-950/40"
    >
      <h2 class="mb-2 text-lg font-bold text-green-800 dark:text-green-200">送信しました</h2>
      <p class="text-green-800 dark:text-green-200">
        お問い合わせありがとうございます。内容を確認のうえ、順次ご返信いたします。
      </p>
    </div>
  )
}
