'use client'

import { useState } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ClipboardIcon, CheckIcon, RefreshCw } from 'lucide-react'

interface QRCardProps {
  title: string
  description: string
  qrData: string
  copyUrl: string
  onRegenerate?: () => void
  isRegenerating?: boolean
  className?: string
}

export function QRCard({
  title,
  description,
  qrData,
  copyUrl,
  onRegenerate,
  isRegenerating = false,
  className = '',
}: QRCardProps) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(copyUrl)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (error) {
      console.error('Failed to copy URL:', error)
    }
  }

  return (
    <div className={`card p-6 ${className}`}>
      <div className="mb-4 flex items-start justify-between">
        <div>
          <h3 className="text-lg font-semibold text-text-primary">{title}</h3>
          <p className="mt-1 text-sm text-text-secondary">{description}</p>
        </div>
        {onRegenerate && (
          <button
            onClick={onRegenerate}
            disabled={isRegenerating}
            className="btn-secondary flex items-center gap-2 text-sm"
          >
            <RefreshCw
              className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`}
            />
            Regenerate
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-6 lg:flex-row">
        {/* QR Code */}
        <div className="rounded-lg bg-white p-4">
          <QRCodeSVG
            value={qrData}
            size={200}
            bgColor="#ffffff"
            fgColor="#000000"
            level="M"
            includeMargin={true}
          />
        </div>

        {/* URL and Copy */}
        <div className="w-full flex-1">
          <label className="mb-2 block text-sm font-medium text-text-secondary">
            Share this URL:
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              value={copyUrl}
              readOnly
              className="input flex-1 bg-background-surface font-mono text-sm"
            />
            <button
              onClick={handleCopy}
              className="btn-secondary flex items-center justify-center p-2"
              title="Copy URL"
            >
              {copied ? (
                <CheckIcon className="h-4 w-4 text-brand" />
              ) : (
                <ClipboardIcon className="h-4 w-4" />
              )}
            </button>
          </div>

          {copied && (
            <p className="mt-1 text-sm text-brand">URL copied to clipboard!</p>
          )}

          <div className="mt-4 rounded-md bg-background-surface p-3">
            <p className="text-xs text-text-secondary">
              <strong>Instructions:</strong> Club owners can scan this QR code
              or use the URL to{' '}
              {title.toLowerCase().includes('registration')
                ? 'register their club and players'
                : 'join the live auction'}
              .
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
