import QRCode from 'qrcode'
import jwt from 'jsonwebtoken'
import { nanoid } from 'nanoid'

export interface QRTokenPayload {
  tournamentId: string
  type: 'registration' | 'auction'
  role: 'club_owner'
  exp: number
  iat: number
  jti: string // unique token ID
}

export interface QRGenerationOptions {
  tournamentId: string
  type: 'registration' | 'auction'
  expiresInHours?: number
  baseUrl?: string
}

export class QRGenerator {
  private static instance: QRGenerator
  private readonly secret: string
  private readonly baseUrl: string

  private constructor() {
    this.secret = process.env.NEXTAUTH_SECRET || 'fallback-secret-for-dev'
    this.baseUrl =
      process.env.QR_BASE_URL ||
      process.env.NEXTAUTH_URL ||
      'http://localhost:3000'
  }

  public static getInstance(): QRGenerator {
    if (!QRGenerator.instance) {
      QRGenerator.instance = new QRGenerator()
    }
    return QRGenerator.instance
  }

  /**
   * Generate a signed JWT token for QR codes
   */
  public generateToken(options: QRGenerationOptions): string {
    const { tournamentId, type, expiresInHours = 24 } = options

    const now = Math.floor(Date.now() / 1000)
    const exp = now + expiresInHours * 60 * 60

    const payload: QRTokenPayload = {
      tournamentId,
      type,
      role: 'club_owner',
      exp,
      iat: now,
      jti: nanoid(),
    }

    return jwt.sign(payload, this.secret, { algorithm: 'HS256' })
  }

  /**
   * Verify and decode a QR token
   */
  public verifyToken(token: string): QRTokenPayload | null {
    try {
      const decoded = jwt.verify(token, this.secret, {
        algorithms: ['HS256'],
      }) as QRTokenPayload

      // Check if token has expired
      const now = Math.floor(Date.now() / 1000)
      if (decoded.exp && decoded.exp < now) {
        return null
      }

      return decoded
    } catch (error) {
      console.error('QR token verification failed:', error)
      return null
    }
  }

  /**
   * Generate QR code URL for a given tournament and type
   */
  public generateQRUrl(options: QRGenerationOptions): string {
    const token = this.generateToken(options)
    const { type } = options

    return `${this.baseUrl}/invite?token=${token}&type=${type}`
  }

  /**
   * Generate QR code as PNG buffer
   */
  public async generateQRCode(options: QRGenerationOptions): Promise<Buffer> {
    const url = this.generateQRUrl(options)

    const qrOptions = {
      type: 'png' as const,
      quality: 0.92,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 256,
    }

    return QRCode.toBuffer(url, qrOptions)
  }

  /**
   * Generate QR code as data URL (base64)
   */
  public async generateQRCodeDataURL(
    options: QRGenerationOptions
  ): Promise<string> {
    const url = this.generateQRUrl(options)

    const qrOptions = {
      type: 'image/png' as const,
      quality: 0.92,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF',
      },
      width: 256,
    }

    return QRCode.toDataURL(url, qrOptions)
  }

  /**
   * Extract tournament and type from a QR URL
   */
  public parseQRUrl(
    url: string
  ): { tournamentId: string; type: string } | null {
    try {
      const urlObj = new URL(url)
      const token = urlObj.searchParams.get('token')
      const type = urlObj.searchParams.get('type')

      if (!token || !type) {
        return null
      }

      const decoded = this.verifyToken(token)
      if (!decoded) {
        return null
      }

      return {
        tournamentId: decoded.tournamentId,
        type: decoded.type,
      }
    } catch (error) {
      console.error('QR URL parsing failed:', error)
      return null
    }
  }
}

// Export singleton instance
export const qrGenerator = QRGenerator.getInstance()
