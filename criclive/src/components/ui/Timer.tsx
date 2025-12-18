'use client'

import { ClockIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

interface TimerProps {
  endTime: Date | string
  onTimeUp?: () => void
  size?: 'sm' | 'md' | 'lg'
  showIcon?: boolean
  className?: string
}

export function Timer({
  endTime,
  onTimeUp,
  size = 'md',
  showIcon = true,
  className = '',
}: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    const calculateTimeRemaining = () => {
      const now = new Date().getTime()
      const end = new Date(endTime).getTime()
      const remaining = Math.max(0, Math.floor((end - now) / 1000))

      setTimeRemaining(remaining)

      if (remaining <= 0) {
        setIsActive(false)
        onTimeUp?.()
      }
    }

    // Initial calculation
    calculateTimeRemaining()

    // Set up interval
    const interval = setInterval(calculateTimeRemaining, 1000)

    return () => clearInterval(interval)
  }, [endTime, onTimeUp])

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const getColorClass = () => {
    if (!isActive) return 'text-text-secondary'
    if (timeRemaining <= 10) return 'text-danger'
    if (timeRemaining <= 30) return 'text-warning'
    return 'text-brand'
  }

  const getSizeClasses = () => {
    switch (size) {
      case 'sm':
        return 'text-sm'
      case 'lg':
        return 'text-2xl font-bold'
      default:
        return 'text-lg font-semibold'
    }
  }

  const getIconSize = () => {
    switch (size) {
      case 'sm':
        return 'w-4 h-4'
      case 'lg':
        return 'w-8 h-8'
      default:
        return 'w-5 h-5'
    }
  }

  return (
    <div
      className={`flex items-center gap-2 ${getSizeClasses()} ${getColorClass()} ${className}`}
    >
      {showIcon && (
        <ClockIcon
          className={`${getIconSize()} ${timeRemaining <= 10 && isActive ? 'animate-pulse' : ''}`}
        />
      )}
      <span className={timeRemaining <= 10 && isActive ? 'animate-pulse' : ''}>
        {isActive ? formatTime(timeRemaining) : "Time's up!"}
      </span>
    </div>
  )
}

interface CountdownCircleProps {
  endTime: Date | string
  size?: number
  strokeWidth?: number
  onTimeUp?: () => void
  className?: string
}

export function CountdownCircle({
  endTime,
  size = 80,
  strokeWidth = 6,
  onTimeUp,
  className = '',
}: CountdownCircleProps) {
  const [timeRemaining, setTimeRemaining] = useState(0)
  const [totalTime, setTotalTime] = useState(0)
  const [isActive, setIsActive] = useState(true)

  useEffect(() => {
    const end = new Date(endTime).getTime()
    const start = end - 30 * 1000 // Assuming 30 second timer
    const total = Math.floor((end - start) / 1000)
    setTotalTime(total)

    const calculateTimeRemaining = () => {
      const now = new Date().getTime()
      const remaining = Math.max(0, Math.floor((end - now) / 1000))

      setTimeRemaining(remaining)

      if (remaining <= 0) {
        setIsActive(false)
        onTimeUp?.()
      }
    }

    calculateTimeRemaining()
    const interval = setInterval(calculateTimeRemaining, 1000)

    return () => clearInterval(interval)
  }, [endTime, onTimeUp])

  const radius = (size - strokeWidth) / 2
  const circumference = radius * 2 * Math.PI
  const progress = totalTime > 0 ? timeRemaining / totalTime : 0
  const strokeDashoffset = circumference - progress * circumference

  const getStrokeColor = () => {
    if (!isActive) return '#6B7280'
    if (timeRemaining <= 5) return '#DC2626'
    if (timeRemaining <= 10) return '#F59E0B'
    return '#00B140'
  }

  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg width={size} height={size} className="-rotate-90 transform">
        {/* Background circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#374151"
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        {/* Progress circle */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={getStrokeColor()}
          strokeWidth={strokeWidth}
          fill="transparent"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-linear"
        />
      </svg>

      {/* Time text overlay */}
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={`text-lg font-bold ${timeRemaining <= 5 && isActive ? 'animate-pulse text-danger' : 'text-text-primary'}`}
        >
          {isActive ? timeRemaining : '0'}
        </span>
      </div>
    </div>
  )
}
