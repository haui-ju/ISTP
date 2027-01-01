import { Context } from 'hono'
import { sql, desc, count, and, ilike } from 'drizzle-orm'
import { z } from 'zod'
import { executeDbOperation } from '@/db/client'
import getAllAgentsSchema from './schema'
import agentSchema from '@/db/schema/agent.schema'

const getAll = async (c: Context) => {
	const parsed = getAllAgentsSchema.safeParse(c.req.query())

	if (!parsed.success) {
		return c.json(
			{
				success: false,
				error: 'Parámetros de búsqueda inválidos',
				errors: z.treeifyError(parsed.error)
			},
			400
		)
	}

	const { q, limit, offset, workspaceId } = parsed.data

	const take = Math.max(1, Number(limit))
	const skip = Math.max(0, Number(offset))

	const whereConditions = [sql`${agentSchema.workspaceId} = ${workspaceId}`]

	if (q) {
		const searchTerm = `%${q.toLowerCase()}%`
		whereConditions.push(
			sql`(${agentSchema.name} ILIKE ${searchTerm} OR ${agentSchema.description} ILIKE ${searchTerm}) OR ${agentSchema.userInstructions} ILIKE ${searchTerm})`
		)
	}

	const finalWhereCondition = whereConditions.length > 0 ? and(...whereConditions) : undefined

	try {
		const { items, total } = await executeDbOperation(c.env, async (db) => {
			const totalResult = await db
				.select({ count: count(agentSchema.id) })
				.from(agentSchema)
				.where(finalWhereCondition)

			const totalCount = totalResult[0]?.count ?? 0

			const itemsRaw = await db
				.select()
				.from(agentSchema)
				.where(finalWhereCondition)
				.limit(take)
				.offset(skip)
				.orderBy(desc(agentSchema.createdAt))

			return {
				items: itemsRaw,
				total: totalCount
			}
		})

		return c.json({
			data: items,
			pagination: {
				total,
				limit: take,
				offset: skip,
				hasMore: skip + take < total
			}
		})
	} catch (error) {
		console.error('[AGENTS_GET_ALL] Error al obtener agentes:', error)
		return c.json({ success: false, error: 'Error al obtener la lista de agentes' }, 500)
	}
}

export default getAll
