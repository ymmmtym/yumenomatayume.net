import type {} from 'hono'

declare module 'hono' {
  interface Env {
    Variables: {}
    Bindings: {
      SEND_EMAIL: SendEmail
      CONTACT_RATE_LIMITER?: RateLimit
      /** HyperForm のフォーム送信先カスタムURL（例: https://hyperform.jp/api/XXXXXXXX）。未設定なら自前送信。 */
      HYPERFORM_FORM_ACTION_URL?: string
    }
  }

  interface ContextRenderer {
    (
      content: string | Promise<string>,
      props?: {
        title?: string
        description?: string
        heroImage?: string
        noindex?: boolean
        article?: {
          pubDate?: string
          updatedDate?: string
          tags?: string[]
        }
      }
    ): Response | Promise<Response>
  }
}
