import type { Context } from 'hono'
import { errorResponse } from '../lib/errors'

export function globalErrorHandler(err: Error, c: Context) {
  const { status, body } = errorResponse(err, c.env)
  return c.json(body, status as 400)
}
