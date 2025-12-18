import { NextResponse } from 'next/server'
import { logger } from './logger'
import { z } from 'zod'

// Standard API response structure
export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
  timestamp: string
  requestId?: string
}

// Error types
export enum ApiErrorType {
  VALIDATION_ERROR = 'VALIDATION_ERROR',
  AUTHENTICATION_ERROR = 'AUTHENTICATION_ERROR',
  AUTHORIZATION_ERROR = 'AUTHORIZATION_ERROR',
  NOT_FOUND_ERROR = 'NOT_FOUND_ERROR',
  RATE_LIMIT_ERROR = 'RATE_LIMIT_ERROR',
  INTERNAL_ERROR = 'INTERNAL_ERROR',
  EXTERNAL_SERVICE_ERROR = 'EXTERNAL_SERVICE_ERROR',
}

// API Error class
export class ApiError extends Error {
  public statusCode: number
  public type: ApiErrorType
  public details?: any

  constructor(
    message: string,
    statusCode: number = 500,
    type: ApiErrorType = ApiErrorType.INTERNAL_ERROR,
    details?: any
  ) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
    this.type = type
    this.details = details
  }

  static validationError(message: string, details?: any): ApiError {
    return new ApiError(message, 400, ApiErrorType.VALIDATION_ERROR, details)
  }

  static authenticationError(message: string = 'Authentication required'): ApiError {
    return new ApiError(message, 401, ApiErrorType.AUTHENTICATION_ERROR)
  }

  static authorizationError(message: string = 'Insufficient permissions'): ApiError {
    return new ApiError(message, 403, ApiErrorType.AUTHORIZATION_ERROR)
  }

  static notFoundError(message: string = 'Resource not found'): ApiError {
    return new ApiError(message, 404, ApiErrorType.NOT_FOUND_ERROR)
  }

  static rateLimitError(message: string = 'Too many requests'): ApiError {
    return new ApiError(message, 429, ApiErrorType.RATE_LIMIT_ERROR)
  }

  static internalError(message: string = 'Internal server error'): ApiError {
    return new ApiError(message, 500, ApiErrorType.INTERNAL_ERROR)
  }

  static externalServiceError(message: string = 'External service error'): ApiError {
    return new ApiError(message, 502, ApiErrorType.EXTERNAL_SERVICE_ERROR)
  }
}

// Success response helper
export function successResponse<T>(
  data: T,
  message?: string,
  statusCode: number = 200,
  requestId?: string
): NextResponse<ApiResponse<T>> {
  const response: ApiResponse<T> = {
    success: true,
    data,
    message,
    timestamp: new Date().toISOString(),
    requestId,
  }

  return NextResponse.json(response, { status: statusCode })
}

// Error response helper
export function errorResponse(
  error: ApiError | Error | string,
  requestId?: string
): NextResponse<ApiResponse> {
  let apiError: ApiError

  if (error instanceof ApiError) {
    apiError = error
  } else if (error instanceof Error) {
    apiError = ApiError.internalError(error.message)
  } else {
    apiError = ApiError.internalError(error)
  }

  const response: ApiResponse = {
    success: false,
    error: apiError.message,
    timestamp: new Date().toISOString(),
    requestId,
  }

  // Log the error
  logger.error(`API Error: ${apiError.message}`, apiError, {
    type: apiError.type,
    statusCode: apiError.statusCode,
    details: apiError.details,
  }, { requestId })

  return NextResponse.json(response, { status: apiError.statusCode })
}

// Validation helper
export function validateRequest<T>(
  schema: z.ZodSchema<T>,
  data: any
): T {
  try {
    return schema.parse(data)
  } catch (error) {
    if (error instanceof z.ZodError) {
      throw ApiError.validationError('Validation failed', error.errors)
    }
    throw error
  }
}

// Async handler wrapper for consistent error handling
export function withErrorHandling<T extends any[], R>(
  handler: (...args: T) => Promise<R>
) {
  return async (...args: T): Promise<R> => {
    try {
      return await handler(...args)
    } catch (error) {
      if (error instanceof ApiError) {
        throw error
      }
      
      // Log unexpected errors
      logger.error('Unexpected error in API handler', error)
      throw ApiError.internalError('An unexpected error occurred')
    }
  }
}

// Rate limiting helper
export function checkApiRateLimit(
  identifier: string,
  limit: number = 100,
  windowMs: number = 60000
): boolean {
  // This would integrate with your rate limiting implementation
  // For now, return true (no rate limiting)
  return true
}

// Request validation middleware
export function validateApiRequest<T>(
  schema: z.ZodSchema<T>
) {
  return (data: any): T => {
    return validateRequest(schema, data)
  }
}

// Response sanitization
export function sanitizeResponse<T>(data: T): T {
  // Remove sensitive fields from responses
  if (typeof data === 'object' && data !== null) {
    const sanitized = { ...data }
    
    // Remove password fields
    if ('password' in sanitized) {
      delete (sanitized as any).password
    }
    
    // Remove internal fields
    if ('__v' in sanitized) {
      delete (sanitized as any).__v
    }
    
    return sanitized
  }
  
  return data
}

// Pagination helper
export interface PaginationParams {
  page: number
  limit: number
  total: number
}

export interface PaginatedResponse<T> {
  data: T[]
  pagination: {
    page: number
    limit: number
    total: number
    pages: number
    hasNext: boolean
    hasPrev: boolean
  }
}

export function createPaginatedResponse<T>(
  data: T[],
  pagination: PaginationParams
): PaginatedResponse<T> {
  const pages = Math.ceil(pagination.total / pagination.limit)
  
  return {
    data,
    pagination: {
      page: pagination.page,
      limit: pagination.limit,
      total: pagination.total,
      pages,
      hasNext: pagination.page < pages,
      hasPrev: pagination.page > 1,
    },
  }
}

// Request timing middleware
export function withTiming<T extends any[], R>(
  handler: (...args: T) => Promise<R>,
  operation: string
) {
  return async (...args: T): Promise<R> => {
    const startTime = Date.now()
    
    try {
      const result = await handler(...args)
      const duration = Date.now() - startTime
      
      logger.info(`Operation completed: ${operation}`, {
        operation,
        duration,
        success: true,
      })
      
      return result
    } catch (error) {
      const duration = Date.now() - startTime
      
      logger.error(`Operation failed: ${operation}`, error, {
        operation,
        duration,
        success: false,
      })
      
      throw error
    }
  }
}

// Security headers helper
export function addSecurityHeaders(response: NextResponse): NextResponse {
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'DENY')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
  
  return response
}
