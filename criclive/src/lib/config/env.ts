import { z } from 'zod'

// Environment variable schema for validation
const envSchema = z.object({
  // Required environment variables
  MONGODB_URI: z.string().url('Invalid MongoDB URI'),
  NEXTAUTH_SECRET: z
    .string()
    .min(32, 'NEXTAUTH_SECRET must be at least 32 characters'),
  NEXTAUTH_URL: z.string().url('Invalid NEXTAUTH_URL'),

  // Optional environment variables with defaults
  NODE_ENV: z
    .enum(['development', 'production', 'test'])
    .default('development'),
  QR_BASE_URL: z.string().url().optional(),

  // Email configuration (optional)
  EMAIL_SERVER: z.string().optional(),
  EMAIL_FROM: z.string().email().optional(),

  // Security settings
  RATE_LIMIT_ENABLED: z
    .string()
    .transform((val: string) => val === 'true')
    .default('true'),
  RATE_LIMIT_REQUESTS_PER_MINUTE: z.string().transform(Number).default('100'),

  // Feature flags
  SOCKET_ENABLED: z
    .string()
    .transform((val: string) => val === 'true')
    .default('true'),
  QR_CODE_ENABLED: z
    .string()
    .transform((val: string) => val === 'true')
    .default('true'),

  // Logging
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
})

class EnvironmentConfig {
  private static instance: EnvironmentConfig
  private config: z.infer<typeof envSchema>

  private constructor() {
    try {
      // Validate environment variables
      this.config = envSchema.parse(process.env)
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error)
      console.error('❌ Environment validation failed:', errorMessage)

      if (error instanceof z.ZodError) {
        const missingVars = error.errors
          .filter(
            (issue: z.ZodIssue) =>
              issue.code === 'invalid_type' && issue.received === 'undefined'
          )
          .map((issue: z.ZodIssue) => issue.path.join('.'))

        if (missingVars.length > 0) {
          console.error('Missing required environment variables:', missingVars)
        }
      }

      // In development, we can continue with defaults, but in production we should fail
      if (process.env.NODE_ENV === 'production') {
        process.exit(1)
      }

      // Fallback for development
      this.config = {
        MONGODB_URI:
          process.env.MONGODB_URI || 'mongodb://localhost:27017/criclive',
        NEXTAUTH_SECRET:
          process.env.NEXTAUTH_SECRET ||
          'development-secret-key-change-in-production',
        NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        NODE_ENV: 'development' as const,
        QR_BASE_URL: process.env.QR_BASE_URL,
        EMAIL_SERVER: process.env.EMAIL_SERVER,
        EMAIL_FROM: process.env.EMAIL_FROM,
        RATE_LIMIT_ENABLED: true,
        RATE_LIMIT_REQUESTS_PER_MINUTE: 100,
        SOCKET_ENABLED: true,
        QR_CODE_ENABLED: true,
        LOG_LEVEL: 'info' as const,
      }
    }
  }

  public static getInstance(): EnvironmentConfig {
    if (!EnvironmentConfig.instance) {
      EnvironmentConfig.instance = new EnvironmentConfig()
    }
    return EnvironmentConfig.instance
  }

  public get<K extends keyof z.infer<typeof envSchema>>(
    key: K
  ): z.infer<typeof envSchema>[K] {
    return this.config[key]
  }

  public getAll(): z.infer<typeof envSchema> {
    return { ...this.config }
  }

  public isDevelopment(): boolean {
    return this.config.NODE_ENV === 'development'
  }

  public isProduction(): boolean {
    return this.config.NODE_ENV === 'production'
  }

  public isTest(): boolean {
    return this.config.NODE_ENV === 'test'
  }

  // Security helpers
  public isSecure(): boolean {
    return (
      this.isProduction() && this.config.NEXTAUTH_URL.startsWith('https://')
    )
  }

  public validateSecuritySettings(): { valid: boolean; issues: string[] } {
    const issues: string[] = []

    if (this.isProduction()) {
      if (!this.config.NEXTAUTH_URL.startsWith('https://')) {
        issues.push('NEXTAUTH_URL should use HTTPS in production')
      }

      if (this.config.NEXTAUTH_SECRET.length < 32) {
        issues.push(
          'NEXTAUTH_SECRET should be at least 32 characters in production'
        )
      }

      if (
        this.config.NEXTAUTH_SECRET ===
        'development-secret-key-change-in-production'
      ) {
        issues.push(
          'NEXTAUTH_SECRET should be changed from default value in production'
        )
      }
    }

    return {
      valid: issues.length === 0,
      issues,
    }
  }
}

// Export singleton instance
export const env = EnvironmentConfig.getInstance()

// Export typed environment variables for convenience
export const {
  MONGODB_URI,
  NEXTAUTH_SECRET,
  NEXTAUTH_URL,
  NODE_ENV,
  QR_BASE_URL,
  EMAIL_SERVER,
  EMAIL_FROM,
} = env.getAll() as z.infer<typeof envSchema>

// Validate security settings on startup
const securityCheck = env.validateSecuritySettings()
if (!securityCheck.valid) {
  console.warn('⚠️  Security configuration issues:', securityCheck.issues)

  if (env.isProduction()) {
    console.error('❌ Security issues found in production environment')
    process.exit(1)
  }
}
