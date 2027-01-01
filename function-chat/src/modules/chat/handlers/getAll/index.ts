import { Context } from "hono"
import { sql, desc, count, and, eq } from "drizzle-orm"
import { z } from "zod"
import { executeDbOperation } from "@/db/client"
import { chats } from "@/db/schema/chat.schema"
import { Env } from "@/config/bindings"
import getAllChats from "./schema"

const getAll = async (c: Context<{ Bindings: Env }>) => {
  const parsed = getAllChats.safeParse(c.req.query())

  if (!parsed.success) {
    return c.json(
      {
        success: false,
        error: "Parámetros de búsqueda inválidos",
        errors: parsed.error.flatten(),
      },
      400
    )
  }

  const { q, limit, offset } = parsed.data
  const take = Math.max(1, Number(limit))
  const skip = Math.max(0, Number(offset))

  const whereConditions = [eq(chats.workspaceId, "1"), eq(chats.isActive, true)]

  if (q?.trim()) {
    const search = `%${q.toLowerCase()}%`
    whereConditions.push(sql`(${chats.name} ILIKE ${search} OR ${chats.description} ILIKE ${search})`)
  }

  const finalWhere = and(...whereConditions)

  try {
    const { items, total } = await executeDbOperation(c.env, async (db) => {
      const totalResult = await db
        .select({ count: count(chats.id) })
        .from(chats)
        .where(finalWhere)

      const itemsRaw = await db
        .select({
          id: chats.id,
          name: chats.name,
          description: chats.description,
          type: chats.type,
          createdBy: chats.createdBy,
          createdAt: chats.createdAt,
          updatedAt: chats.updatedAt,
        })
        .from(chats)
        .where(finalWhere)
        .limit(take)
        .offset(skip)
        .orderBy(desc(chats.createdAt))

      return {
        items: itemsRaw,
        total: Number(totalResult[0]?.count ?? 0),
      }
    })

    return c.json({
      data: items,
      pagination: {
        total,
        limit: take,
        offset: skip,
        hasMore: skip + take < total,
      },
    })
  } catch (error) {
    console.error("[CHATS_GET_ALL]:", error)
    return c.json({ success: false, error: "Error al obtener la lista de chats" }, 500)
  }
}

export default getAll
