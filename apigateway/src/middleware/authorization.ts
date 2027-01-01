import { createMiddleware } from 'hono/factory'
import { HTTPException } from 'hono/http-exception'
import { getCookie } from 'hono/cookie'
import { Env } from '../config/bindings'

export const publicAuthEndpoints = [
	'/v1/auth/sign-in/social',
	'/v1/auth/sign-up/email',
	'/v1/auth/sign-in/email',
	'/v1/auth/forget-password',
	'/v1/auth/reset-password',
	'/v1/auth/verify-email',
	'/v1/auth/send-verification-email',
	'/v1/auth/request-password-reset',
	'/v1/auth/reset-password/:token',
	'/v1/auth/get-session',
	'/v1/auth/checkout',
	'/v1/auth/polar/webhooks',
	'/v1/subscriptions/webhooks/polar'
]

export const authMiddleware = createMiddleware<{ Bindings: Env }>(async (c, next) => {
	const path = new URL(c.req.url).pathname

	if (publicAuthEndpoints.some((pub) => path === pub || path.startsWith(pub))) {
		return next()
	}

	const bearer = c.req.header('Authorization')?.replace('Bearer ', '')
	const cookieToken = getCookie(c, '__Secure-session_token') || getCookie(c, 'session_token')
	const rawToken = bearer || cookieToken
	const token = rawToken?.split('.')[0]

	console.log('[authMiddleware] Request Path:', path)
	console.log('[authMiddleware] Headers:', {
		authorization: c.req.header('authorization'),
		xGatewayAuth: c.req.header('x-gateway-auth'),
		cookie: c.req.header('cookie')
	})
	console.log('[authMiddleware] Token:', token)

	if (!token) {
		throw new HTTPException(401, {
			message: 'Unauthorized from apigateway'
		})
	}

	try {
		const authResponse = await c.env.WORKER_AUTHORIZER_SAAS.authorizer(token)

		if (!authResponse.authorized) {
			throw new HTTPException(403, { message: 'Forbidden from apigateway' })
		}

		// Guardar info del usuario en el contexto
		;(c as any).set('USER_DATA', authResponse.user)
		;(c as any).set('SUBSCRIPTION_DATA', authResponse?.subscriptionUsage)

		await next()
	} catch (error) {
		console.error('[authMiddleware] Auth error:', error)
		if (error instanceof HTTPException) throw error
		throw new HTTPException(500, {
			message: 'Authentication service error from apigateway-saas'
		})
	}
})
