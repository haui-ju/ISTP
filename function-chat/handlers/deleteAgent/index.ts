import { Context } from 'hono'
import { z } from 'zod'
import { executeDbOperation } from '@/db/client'
import { eq, and } from 'drizzle-orm'
import { deleteAgentSchema } from './schema'
import agentSchema from '@/db/schema/agent.schema'

const deleteAgent = async (c: Context) => {
	const body = await c.req.json().catch(() => null)

	const parsed = deleteAgentSchema.safeParse(body)
	if (!parsed.success) {
		return c.json(
			{
				success: false,
				error: 'Datos inválidos para eliminar el agente',
				errors: z.treeifyError(parsed.error)
			},
			400
		)
	}

	const { id, workspaceId } = parsed.data

	try {
		const updated = await executeDbOperation(c.env, async (db) => {
			const [existing] = await db
				.select()
				.from(agentSchema)
				.where(and(eq(agentSchema.id, id), eq(agentSchema.workspaceId, workspaceId)))

			if (!existing) throw new Error('El agente no existe o no pertenece al workspace especificado')

			const [deletedAgent] = await db
				.update(agentSchema)
				.set({ status: 'deleted' })
				.where(and(eq(agentSchema.id, id), eq(agentSchema.workspaceId, workspaceId)))
				.returning()

			return deletedAgent
		})

		return c.json({
			success: true,
			message: 'Agente eliminado exitosamente'
		})
	} catch (error) {
		console.error('[AGENTS_DELETE] Error al eliminar agente:', error)
		return c.json(
			{
				success: false,
				error: error instanceof Error ? error.message : 'Error al eliminar el agente'
			},
			500
		)
	}
}

export default deleteAgent
