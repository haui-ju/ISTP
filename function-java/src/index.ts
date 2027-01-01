import { Container, getContainer } from "@cloudflare/containers"
import { Hono } from "hono"

import { logger } from "hono/logger"
import { prettyJSON } from "hono/pretty-json"
import { cors } from "hono/cors"
import { Env } from "./config/bindings"

export class ContainerJava extends Container<Env> {
  defaultPort = 8080
  sleepAfter = "2m"
  envVars = {
    MESSAGE: this.env.SPRING_BOOT_ENDPOINT,
  }

  override onStart() {
    console.log()
    console.log("🟢 Container successfully started")
  }

  override onStop() {
    console.log("🛑 Container successfully shut down")
  }

  override onError(error: unknown) {
    console.error("❌ Container error:", error)
  }
}

const app = new Hono<{ Bindings: Env }>() as any

app.use("*", logger())
app.use("*", prettyJSON())

app.use(
  "*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowHeaders: ["Content-Type", "Authorization", "Nami_Auth_Session"],
    credentials: true,
  })
)

app.get("*", async (c: any) => {
  const container = getContainer(c.env.MY_CONTAINER, "java-instance")
  return await container.fetch(c.env.SPRING_BOOT_ENDPOINT)
})

export default app
