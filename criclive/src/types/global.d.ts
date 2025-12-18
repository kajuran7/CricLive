/// <reference types="node" />

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      NODE_ENV: 'development' | 'production' | 'test'
      MONGODB_URI: string
      NEXTAUTH_SECRET: string
      NEXTAUTH_URL: string
      QR_BASE_URL?: string
      EMAIL_SERVER?: string
      EMAIL_FROM?: string
      RATE_LIMIT_ENABLED?: string
      RATE_LIMIT_REQUESTS_PER_MINUTE?: string
      SOCKET_ENABLED?: string
      QR_CODE_ENABLED?: string
      LOG_LEVEL?: 'error' | 'warn' | 'info' | 'debug'
      SMTP_HOST?: string
      SMTP_PORT?: string
      SMTP_USER?: string
      SMTP_PASS?: string
      SMTP_FROM?: string
      STRIPE_SECRET_KEY?: string
      NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY?: string
      SOCKET_URL?: string
    }
  }
}

export {}
