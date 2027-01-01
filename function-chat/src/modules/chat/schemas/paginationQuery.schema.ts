import { z } from "zod"

const paginationQuerySchema = z.object({
  limit: z.number().default(10),
  offset: z.number().default(0),
  q: z.string().optional().default(""),
})

export { paginationQuerySchema }
