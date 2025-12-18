'use client'

import React, { Component, ErrorInfo, ReactNode } from 'react'
import { AlertTriangleIcon, RefreshCwIcon } from 'lucide-react'
import { logger } from '@/lib/utils/logger'

interface Props {
  children: ReactNode
  fallback?: ReactNode
}

interface State {
  hasError: boolean
  error?: Error
  errorInfo?: ErrorInfo
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props)
    this.state = { hasError: false }
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error }
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    this.setState({ error, errorInfo })

    // Log error for monitoring
    logger.error('React Error Boundary caught an error', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    })

    // In production, you might want to send this to an error reporting service
    if (process.env.NODE_ENV === 'production') {
      this.reportErrorToService(error, errorInfo)
    }
  }

  private reportErrorToService(error: Error, errorInfo: ErrorInfo) {
    // Implement error reporting service integration here
    // e.g., Sentry, Bugsnag, etc.
    console.error('Reported to error service:', { error, errorInfo })
  }

  private handleRetry = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  private handleReload = () => {
    window.location.reload()
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback
      }

      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-4">
          <div className="w-full max-w-md">
            <div className="card text-center">
              <AlertTriangleIcon className="mx-auto mb-4 h-16 w-16 text-danger" />

              <h1 className="mb-2 text-2xl font-bold text-text-primary">
                Something went wrong
              </h1>

              <p className="mb-6 text-text-secondary">
                We encountered an unexpected error. Please try refreshing the
                page or contact support if the problem persists.
              </p>

              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mb-6 text-left">
                  <summary className="mb-2 cursor-pointer text-sm font-medium text-text-secondary">
                    Error Details (Development)
                  </summary>
                  <div className="max-h-40 overflow-auto rounded bg-background-surface p-3 font-mono text-xs text-danger">
                    <div className="mb-2">
                      <strong>Error:</strong> {this.state.error.message}
                    </div>
                    {this.state.error.stack && (
                      <div>
                        <strong>Stack:</strong>
                        <pre className="mt-1 whitespace-pre-wrap">
                          {this.state.error.stack}
                        </pre>
                      </div>
                    )}
                  </div>
                </details>
              )}

              <div className="flex justify-center gap-3">
                <button
                  onClick={this.handleRetry}
                  className="btn-secondary flex items-center gap-2"
                >
                  <RefreshCwIcon className="h-4 w-4" />
                  Try Again
                </button>

                <button onClick={this.handleReload} className="btn-primary">
                  Reload Page
                </button>
              </div>

              <div className="mt-6 border-t border-border pt-4">
                <p className="text-xs text-text-secondary">
                  Error ID: {Date.now().toString(36)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}

// Simpler functional error boundary for specific components
export function SimpleErrorBoundary({
  children,
  fallback,
}: {
  children: ReactNode
  fallback?: ReactNode
}) {
  return <ErrorBoundary fallback={fallback}>{children}</ErrorBoundary>
}
