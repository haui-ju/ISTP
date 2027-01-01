import { Context } from 'hono'
import { z } from 'zod'
import { executeDbOperation } from '@/db/client'
import { createAgentSchema } from './schema'
import agentSchema from '@/db/schema/agent.schema'

const createAgent = async (c: Context) => {
	const body = await c.req.json().catch(() => null)

	const parsed = createAgentSchema.safeParse(body)
	if (!parsed.success) {
		return c.json(
			{
				success: false,
				error: 'Datos inválidos para crear el agente',
				errors: z.treeifyError(parsed.error)
			},
			400
		)
	}

	const data = parsed.data

	try {
		const result = await executeDbOperation(c.env, async (db) => {
			const [inserted] = await db
				.insert(agentSchema)
				.values({
					workspaceId: data.workspaceId,
					name: data.name,
					description: data.description,
					systemInstructions: data.systemInstructions,
					userInstructions: data.userInstructions,
					model: data.model,
					functions: JSON.stringify(data.functions)
				})
				.returning()

			return inserted
		})

		return c.json(
			{
				success: true,
				message: 'Agente creado exitosamente',
				data: result
			},
			201
		)
	} catch (error) {
		console.error('[AGENTS_CREATE]: Error al crear agente:', error)
		return c.json(
			{
				success: false,
				error: 'Error al crear el agente'
			},
			500
		)
	}
}

export default createAgent
