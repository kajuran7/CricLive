import { z } from 'zod'

// Log levels
export enum LogLevel {
  ERROR = 'error',
  WARN = 'warn',
  INFO = 'info',
  DEBUG = 'debug',
}

// Log entry schema
const logEntrySchema = z.object({
  timestamp: z.string(),
  level: z.nativeEnum(LogLevel),
  message: z.string(),
  context: z.record(z.any()).optional(),
  error: z.any().optional(),
  userId: z.string().optional(),
  requestId: z.string().optional(),
  ip: z.string().optional(),
  userAgent: z.string().optional(),
})

type LogEntry = z.infer<typeof logEntrySchema>

// Structured logger class
class Logger {
  private isDevelopment = process.env.NODE_ENV === 'development'
  private isProduction = process.env.NODE_ENV === 'production'

  private formatLogEntry(entry: LogEntry): string {
    const base = `[${entry.timestamp}] ${entry.level.toUpperCase()}: ${entry.message}`
    
    if (entry.context) {
      return `${base} | Context: ${JSON.stringify(entry.context)}`
    }
    
    return base
  }

  private createLogEntry(
    level: LogLevel,
    message: string,
    context?: Record<string, any>,
    error?: any,
    metadata?: {
      userId?: string
      requestId?: string
      ip?: string
      userAgent?: string
    }
  ): LogEntry {
    return {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      error: error ? {
        name: error.name,
        message: error.message,
        stack: error.stack,
      } : undefined,
      userId: metadata?.userId,
      requestId: metadata?.requestId,
      ip: metadata?.ip,
      userAgent: metadata?.userAgent,
    }
  }

  private log(entry: LogEntry): void {
    const formattedMessage = this.formatLogEntry(entry)
    
    switch (entry.level) {
      case LogLevel.ERROR:
        console.error(formattedMessage)
        if (entry.error) {
          console.error('Error details:', entry.error)
        }
        break
      case LogLevel.WARN:
        console.warn(formattedMessage)
        break
      case LogLevel.INFO:
        console.info(formattedMessage)
        break
      case LogLevel.DEBUG:
        if (this.isDevelopment) {
          console.debug(formattedMessage)
        }
        break
    }

    // In production, you might want to send logs to a service like Sentry, LogRocket, etc.
    if (this.isProduction && entry.level === LogLevel.ERROR) {
      // TODO: Send to error tracking service
      // Example: Sentry.captureException(entry.error)
    }
  }

  error(
    message: string,
    error?: any,
    context?: Record<string, any>,
    metadata?: {
      userId?: string
      requestId?: string
      ip?: string
      userAgent?: string
    }
  ): void {
    const entry = this.createLogEntry(LogLevel.ERROR, message, context, error, metadata)
    this.log(entry)
  }

  warn(
    message: string,
    context?: Record<string, any>,
    metadata?: {
      userId?: string
      requestId?: string
      ip?: string
      userAgent?: string
    }
  ): void {
    const entry = this.createLogEntry(LogLevel.WARN, message, context, undefined, metadata)
    this.log(entry)
  }

  info(
    message: string,
    context?: Record<string, any>,
    metadata?: {
      userId?: string
      requestId?: string
      ip?: string
      userAgent?: string
    }
  ): void {
    const entry = this.createLogEntry(LogLevel.INFO, message, context, undefined, metadata)
    this.log(entry)
  }

  debug(
    message: string,
    context?: Record<string, any>,
    metadata?: {
      userId?: string
      requestId?: string
      ip?: string
      userAgent?: string
    }
  ): void {
    const entry = this.createLogEntry(LogLevel.DEBUG, message, context, undefined, metadata)
    this.log(entry)
  }

  // Specialized logging methods
  auth(
    action: 'login' | 'logout' | 'register' | 'password_reset',
    userId?: string,
    success: boolean = true,
    metadata?: {
      ip?: string
      userAgent?: string
      requestId?: string
    }
  ): void {
    const message = `Authentication ${action} ${success ? 'successful' : 'failed'}`
    const context = { action, success }
    
    this.info(message, context, {
      userId,
      ...metadata,
    })
  }

  api(
    method: string,
    path: string,
    statusCode: number,
    duration: number,
    userId?: string,
    metadata?: {
      ip?: string
      userAgent?: string
      requestId?: string
    }
  ): void {
    const level = statusCode >= 400 ? LogLevel.ERROR : LogLevel.INFO
    const message = `${method} ${path} - ${statusCode} (${duration}ms)`
    const context = { method, path, statusCode, duration }
    
    const entry = this.createLogEntry(level, message, context, undefined, {
      userId,
      ...metadata,
    })
    this.log(entry)
  }

  security(
    event: 'rate_limit' | 'invalid_token' | 'unauthorized_access' | 'suspicious_activity',
    details: Record<string, any>,
    metadata?: {
      ip?: string
      userAgent?: string
      requestId?: string
    }
  ): void {
    const message = `Security event: ${event}`
    this.warn(message, details, metadata)
  }

  payment(
    action: 'payment_intent_created' | 'payment_succeeded' | 'payment_failed' | 'refund_processed',
    amount: number,
    currency: string,
    userId?: string,
    metadata?: {
      paymentIntentId?: string
      requestId?: string
    }
  ): void {
    const message = `Payment ${action}: ${amount} ${currency}`
    const context = { action, amount, currency }
    
    this.info(message, context, {
      userId,
      ...metadata,
    })
  }

  auction(
    action: 'bid_placed' | 'lot_sold' | 'auction_started' | 'auction_ended',
    auctionId: string,
    details: Record<string, any>,
    userId?: string,
    metadata?: {
      requestId?: string
    }
  ): void {
    const message = `Auction ${action}: ${auctionId}`
    const context = { action, auctionId, ...details }
    
    this.info(message, context, {
      userId,
      ...metadata,
    })
  }
}

// Export singleton instance
export const logger = new Logger()

// Convenience functions for backward compatibility
export function logError(message: string, error?: any, context?: Record<string, any>): void {
  logger.error(message, error, context)
}

export function logInfo(message: string, context?: Record<string, any>): void {
  logger.info(message, context)
}

export function logWarning(message: string, context?: Record<string, any>): void {
  logger.warn(message, context)
}

export function logDebug(message: string, context?: Record<string, any>): void {
  logger.debug(message, context)
}

