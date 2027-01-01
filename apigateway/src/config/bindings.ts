import type { Fetcher } from "@cloudflare/workers-types"

export interface Env {
  WORKER_AUTHORIZER_SAAS: {
    authorizer: (token: string) => Promise<{ authorized: boolean; user?: any; subscriptionUsage?: any }>
  }

  WORKER_JAVA: Fetcher
  WORKER_PYTHON: Fetcher
  WORKER_CHAT: Fetcher
  GATEWAY_SECRET: string
}
