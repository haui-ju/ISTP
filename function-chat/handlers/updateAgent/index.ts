import { Context } from 'hono'
import { z } from 'zod'
import { executeDbOperation } from '@/db/client'
import { eq } from 'drizzle-orm'
import { updateAgentSchema } from './schema'
import agentSchema from '@/db/schema/agent.schema'

const updateAgent = async (c: Context) => {
	const body = await c.req.json().catch(() => null)

	const parsed = updateAgentSchema.safeParse(body)
	if (!parsed.success) {
		return c.json(
			{
				success: false,
				error: 'Datos inválidos para actualizar el agente',
				errors: z.treeifyError(parsed.error)
			},
			400
		)
	}

	const { id, name, description, systemInstructions, userInstructions, functions, model, status } = parsed.data

	try {
		const updated = await executeDbOperation(c.env, async (db) => {
			const [existing] = await db.select().from(agentSchema).where(eq(agentSchema.id, id))

			if (!existing) {
				throw new Error('El agente no existe o no pertenece al workspace especificado')
			}

			const [updatedAgent] = await db
				.update(agentSchema)
				.set({ name, description, systemInstructions, userInstructions, model, functions, status })
				.where(eq(agentSchema.id, id))
				.returning()

			return updatedAgent
		})

		return c.json({
			success: true,
			message: 'Agente actualizado exitosamente',
			data: updated
		})
	} catch (error) {
		console.error('[AGENTS_UPDATE]: Error al actualizar agente:', error)
		return c.json(
			{
				success: false,
				error: error instanceof Error ? error.message : 'Error al actualizar el agente'
			},
			500
		)
	}
}

export default updateAgent
