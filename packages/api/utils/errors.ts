export interface ApiError {
  error: {
    code: string
    message: string
    details?: unknown
  }
}

export function createApiError(code: string, message: string, status: number, details?: unknown): Response {
  const body: ApiError = {
    error: {
      code,
      message,
      ...(details !== undefined && { details }),
    },
  }
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

export function badRequest(message: string, details?: unknown) {
  return createApiError('BAD_REQUEST', message, 400, details)
}

export function unauthorized(message = 'Invalid or missing API key') {
  return createApiError('UNAUTHORIZED', message, 401)
}

export function forbidden(message = 'Insufficient permissions') {
  return createApiError('FORBIDDEN', message, 403)
}

export function notFound(message = 'Resource not found') {
  return createApiError('NOT_FOUND', message, 404)
}

export function conflict(message: string) {
  return createApiError('CONFLICT', message, 409)
}

export function tooManyRequests(retryAfter: number) {
  const body: ApiError = {
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests',
    },
  }
  return new Response(JSON.stringify(body), {
    status: 429,
    headers: {
      'Content-Type': 'application/json',
      'Retry-After': String(retryAfter),
    },
  })
}
