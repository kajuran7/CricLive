import { z } from 'zod'
import bcrypt from 'bcryptjs'

// Input sanitization function
export function sanitizeString(input: string): string {
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove potential HTML tags
    .replace(/[&]/g, '&amp;') // Escape ampersands
    .replace(/["]/g, '&quot;') // Escape quotes
    .replace(/[']/g, '&#x27;') // Escape apostrophes
    .replace(/[/]/g, '&#x2F;') // Escape forward slashes
}

// Password validation schema
export const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/^(?=.*[a-z])/, 'Password must contain at least one lowercase letter')
  .regex(/^(?=.*[A-Z])/, 'Password must contain at least one uppercase letter')
  .regex(/^(?=.*\d)/, 'Password must contain at least one number')
  .regex(/^(?=.*[@$!%*?&])/, 'Password must contain at least one special character (@$!%*?&)')

// Email validation schema
export const emailSchema = z
  .string()
  .email('Invalid email address')
  .transform(val => val.toLowerCase().trim())

// Name validation schema
export const nameSchema = z
  .string()
  .min(2, 'Name must be at least 2 characters')
  .max(50, 'Name must be less than 50 characters')
  .regex(/^[a-zA-Z\s]+$/, 'Name can only contain letters and spaces')
  .transform(sanitizeString)

// Phone validation schema
export const phoneSchema = z
  .string()
  .regex(/^[\+]?[1-9][\d]{0,15}$/, 'Invalid phone number')
  .transform(val => val.replace(/\s/g, ''))

// User registration schema
export const userRegistrationSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  role: z.enum(['tournament_owner', 'club_owner', 'viewer']).default('viewer'),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Tournament creation schema
export const tournamentSchema = z.object({
  name: z.string().min(3).max(100).transform(sanitizeString),
  description: z.string().max(500).optional().transform(val => val ? sanitizeString(val) : val),
  budgetPerClub: z.number().min(100).max(1000000),
  maxPlayersPerClub: z.number().min(5).max(25),
  auctionSettings: z.object({
    baseBid: z.number().min(1).default(10),
    incrementAmount: z.number().min(1).default(10),
    timeLimitPerBid: z.number().min(5).max(300).default(20),
  }).optional(),
})

// Player registration schema
export const playerRegistrationSchema = z.object({
  name: nameSchema,
  email: emailSchema,
  password: passwordSchema,
  confirmPassword: z.string(),
  phone: phoneSchema,
  age: z.number().min(16).max(50),
  role: z.enum(['batsman', 'bowler', 'all-rounder', 'wicket-keeper']),
  experience: z.enum(['beginner', 'intermediate', 'advanced']),
  medicalConditions: z.string().max(500).optional().transform(val => val ? sanitizeString(val) : val),
  emergencyContact: z.string().min(1).max(100).transform(sanitizeString),
  tournamentId: z.string().optional(),
  inviteToken: z.string().optional(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
})

// Bid validation schema
export const bidSchema = z.object({
  amount: z.number().positive('Bid amount must be positive'),
  lotId: z.string().min(1, 'Lot ID is required'),
})

// Rate limiting for API endpoints
const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

export function checkRateLimit(identifier: string, limit: number = 100, windowMs: number = 60000): boolean {
  const now = Date.now()
  const key = `${identifier}:${Math.floor(now / windowMs)}`
  
  const current = rateLimitMap.get(key)
  
  if (!current || now > current.resetTime) {
    rateLimitMap.set(key, { count: 1, resetTime: now + windowMs })
    return true
  }
  
  if (current.count >= limit) {
    return false
  }
  
  current.count++
  return true
}

// Password hashing utility
export async function hashPassword(password: string): Promise<string> {
  const saltRounds = 12
  return bcrypt.hash(password, saltRounds)
}

// Password verification utility
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash)
}

// Generate secure random string
export function generateSecureToken(length: number = 32): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'
  let result = ''
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

// Validate MongoDB ObjectId
export function isValidObjectId(id: string): boolean {
  return /^[0-9a-fA-F]{24}$/.test(id)
}

// XSS prevention - escape HTML
export function escapeHtml(text: string): string {
  const map: { [key: string]: string } = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#039;'
  }
  return text.replace(/[&<>"']/g, (m) => map[m])
}

// SQL injection prevention (for any potential SQL-like queries)
export function sanitizeQuery(query: string): string {
  return query
    .replace(/['";]/g, '') // Remove dangerous characters
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*.*?\*\//g, '') // Remove SQL block comments
    .trim()
}

// CSRF token validation
export function validateCSRFToken(token: string, sessionToken: string): boolean {
  if (!token || !sessionToken) return false
  return token === sessionToken
}

// Input length validation
export function validateInputLength(input: string, min: number, max: number): boolean {
  return input.length >= min && input.length <= max
}

// Email format validation
export function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Phone number validation
export function isValidPhone(phone: string): boolean {
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/
  return phoneRegex.test(phone.replace(/\s/g, ''))
}
