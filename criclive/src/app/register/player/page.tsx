'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import {
  EyeIcon,
  EyeOffIcon,
  UserIcon,
  MailIcon,
  LockIcon,
  PhoneIcon,
  CalendarIcon,
} from 'lucide-react'

export default function PlayerRegistrationPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  const tournamentId = searchParams.get('tournament')
  const token = searchParams.get('token')

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const formData = new FormData(e.currentTarget)
    const data = {
      name: formData.get('name') as string,
      email: formData.get('email') as string,
      password: formData.get('password') as string,
      confirmPassword: formData.get('confirmPassword') as string,
      phone: formData.get('phone') as string,
      age: parseInt(formData.get('age') as string),
      role: formData.get('role') as string,
      experience: formData.get('experience') as string,
      medicalConditions: formData.get('medicalConditions') as string,
      emergencyContact: formData.get('emergencyContact') as string,
      tournamentId: tournamentId,
      token: token,
    }

    // Validation
    if (data.password !== data.confirmPassword) {
      setError('Passwords do not match')
      setLoading(false)
      return
    }

    if (data.password.length < 6) {
      setError('Password must be at least 6 characters long')
      setLoading(false)
      return
    }

    try {
      const response = await fetch('/api/registration/player', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (response.ok) {
        setSuccess(true)
        // Auto-login after successful registration
        const result = await signIn('credentials', {
          email: data.email,
          password: data.password,
          redirect: false,
        })

        if (result?.ok) {
          router.push('/player/dashboard')
        } else {
          router.push('/login?message=Registration successful. Please sign in.')
        }
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Registration failed')
      }
    } catch (error) {
      console.error('Registration error:', error)
      setError('An unexpected error occurred. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
              <svg
                className="h-6 w-6 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            </div>
            <h2 className="mt-6 text-3xl font-bold text-text-primary">
              Registration Successful!
            </h2>
            <p className="mt-2 text-text-secondary">
              Welcome to CricLive! Your account has been created successfully.
            </p>
          </div>
          <div className="text-center">
            <Link href="/login" className="btn-primary">
              Continue to Login
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12 sm:px-6 lg:px-8">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-text-primary">
            Player Registration
          </h1>
          <p className="mt-2 text-text-secondary">
            Join the tournament and start your cricket journey
          </p>
        </div>

        <div className="card">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="rounded-md border border-danger/20 bg-danger/10 p-3">
                <p className="text-sm text-danger">{error}</p>
              </div>
            )}

            {/* Personal Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Personal Information
              </h3>

              <div>
                <label
                  htmlFor="name"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="name"
                    name="name"
                    type="text"
                    required
                    className="input pl-10"
                    placeholder="Enter your full name"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="email"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Email Address
                </label>
                <div className="relative">
                  <MailIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    className="input pl-10"
                    placeholder="Enter your email"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="phone"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Phone Number
                </label>
                <div className="relative">
                  <PhoneIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    required
                    className="input pl-10"
                    placeholder="Enter your phone number"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="age"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Age
                </label>
                <div className="relative">
                  <CalendarIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="age"
                    name="age"
                    type="number"
                    min="5"
                    max="100"
                    required
                    className="input pl-10"
                    placeholder="Enter your age"
                    disabled={loading}
                  />
                </div>
              </div>
            </div>

            {/* Cricket Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Cricket Information
              </h3>

              <div>
                <label
                  htmlFor="role"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Playing Role
                </label>
                <select
                  id="role"
                  name="role"
                  required
                  className="input"
                  disabled={loading}
                >
                  <option value="">Select your role</option>
                  <option value="batsman">Batsman</option>
                  <option value="bowler">Bowler</option>
                  <option value="all-rounder">All-Rounder</option>
                  <option value="wicket-keeper">Wicket Keeper</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="experience"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Years of Experience
                </label>
                <select
                  id="experience"
                  name="experience"
                  required
                  className="input"
                  disabled={loading}
                >
                  <option value="">Select experience level</option>
                  <option value="beginner">Beginner (0-1 years)</option>
                  <option value="intermediate">Intermediate (2-5 years)</option>
                  <option value="advanced">Advanced (5+ years)</option>
                </select>
              </div>
            </div>

            {/* Medical Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Medical Information
              </h3>

              <div>
                <label
                  htmlFor="medicalConditions"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Medical Conditions (Optional)
                </label>
                <textarea
                  id="medicalConditions"
                  name="medicalConditions"
                  rows={3}
                  className="input"
                  placeholder="Any medical conditions we should be aware of..."
                  disabled={loading}
                />
              </div>

              <div>
                <label
                  htmlFor="emergencyContact"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Emergency Contact
                </label>
                <input
                  id="emergencyContact"
                  name="emergencyContact"
                  type="text"
                  required
                  className="input"
                  placeholder="Name and phone number"
                  disabled={loading}
                />
              </div>
            </div>

            {/* Account Security */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-text-primary">
                Account Security
              </h3>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Password
                </label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    className="input pl-10 pr-10"
                    placeholder="Create a password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    disabled={loading}
                  >
                    {showPassword ? (
                      <EyeOffIcon className="h-4 w-4 text-text-secondary" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-text-secondary" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-1 block text-sm font-medium text-text-secondary"
                >
                  Confirm Password
                </label>
                <div className="relative">
                  <LockIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 transform text-text-secondary" />
                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? 'text' : 'password'}
                    required
                    className="input pl-10 pr-10"
                    placeholder="Confirm your password"
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3"
                    disabled={loading}
                  >
                    {showConfirmPassword ? (
                      <EyeOffIcon className="h-4 w-4 text-text-secondary" />
                    ) : (
                      <EyeIcon className="h-4 w-4 text-text-secondary" />
                    )}
                  </button>
                </div>
              </div>
            </div>

            <div>
              <button
                type="submit"
                disabled={loading}
                className="btn-primary flex w-full items-center justify-center gap-2 disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent"></div>
                    Creating Account...
                  </>
                ) : (
                  'Create Account'
                )}
              </button>
            </div>

            <div className="text-center">
              <p className="text-sm text-text-secondary">
                Already have an account?{' '}
                <Link
                  href="/login"
                  className="font-medium text-brand hover:text-brand-hover"
                >
                  Sign in here
                </Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
