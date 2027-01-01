export type Env = {
  WORKER_SUBSCRIPTION_EVENTS: {
    eventIngestion: (data: { name: string; userId: string; metadata: any }) => Promise<any>
  }
  HYPERDRIVE?: {
    connectionString: string
  }
  GATEWAY_SECRET: string
}
