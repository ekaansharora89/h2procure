export class AppError extends Error {
  constructor(
    message: string,
    public status: number = 500,
    public code: string = 'INTERNAL_ERROR'
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function isProduction(env?: { ENVIRONMENT?: string }): boolean {
  return env?.ENVIRONMENT === 'production' || env?.ENVIRONMENT === 'staging'
}

export function errorResponse(
  e: unknown,
  env?: { ENVIRONMENT?: string }
): { body: { error: string; code?: string; details?: string }; status: number } {
  if (e instanceof AppError) {
    return {
      status: e.status,
      body: { error: e.message, code: e.code },
    }
  }
  const message = e instanceof Error ? e.message : 'Unknown error'
  console.error('[error]', e)
  return {
    status: 500,
    body: isProduction(env)
      ? { error: 'Internal server error', code: 'INTERNAL_ERROR' }
      : { error: 'Internal server error', code: 'INTERNAL_ERROR', details: message },
  }
}
