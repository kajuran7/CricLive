'use client'

import { useEffect, useState, useCallback, useRef } from 'react'
import { io, Socket } from 'socket.io-client'

interface Player {
  _id: string
  name: string
  age: number
  role: string
  image_url?: string
  stats?: {
    matches?: number
    runs?: number
    wickets?: number
    average?: number
  }
}

interface Club {
  _id: string
  name: string
}

interface AuctionLot {
  id: string
  player: Player
  currentPrice: number
  basePrice: number
  timeLimit: number
  startTime: Date
  endTime: Date
}

interface Bid {
  id: string
  amount: number
  club: Club
  createdAt: Date
}

interface LeaderboardEntry {
  clubId: string
  clubName: string
  totalSpent: number
  remainingBudget: number
  playersWon: number
}

interface AuctionState {
  currentLot: AuctionLot | null
  topBid: Bid | null
  leaderboard: LeaderboardEntry[]
  isConnected: boolean
  timeRemaining: number
}

interface UseAuctionSocketOptions {
  tournamentShortId: string
  role: 'tournament_owner' | 'club_owner' | 'viewer'
  token?: string
  onError?: (error: string) => void
  onBidSuccess?: (bid: Bid) => void
  onLotResult?: (result: any) => void
}

export function useAuctionSocket(options: UseAuctionSocketOptions) {
  const { tournamentShortId, role, token, onError, onBidSuccess, onLotResult } =
    options

  const [state, setState] = useState<AuctionState>({
    currentLot: null,
    topBid: null,
    leaderboard: [],
    isConnected: false,
    timeRemaining: 0,
  })

  const socketRef = useRef<Socket | null>(null)
  const timerRef = useRef<NodeJS.Timeout | null>(null)

  // Calculate time remaining
  const updateTimeRemaining = useCallback(() => {
    if (state.currentLot?.endTime) {
      const now = new Date().getTime()
      const endTime = new Date(state.currentLot.endTime).getTime()
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000))

      setState((prev) => ({ ...prev, timeRemaining: remaining }))

      if (remaining <= 0 && timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [state.currentLot?.endTime])

  // Start timer for countdown
  useEffect(() => {
    if (state.currentLot?.endTime && !timerRef.current) {
      timerRef.current = setInterval(updateTimeRemaining, 1000)
      updateTimeRemaining() // Initial call
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current)
        timerRef.current = null
      }
    }
  }, [state.currentLot?.endTime, updateTimeRemaining])

  // Initialize socket connection
  useEffect(() => {
    if (!tournamentShortId) return

    const socketPath = `/auction/${tournamentShortId}`

    const socket = io(socketPath, {
      path: '/api/socket',
      transports: ['websocket', 'polling'],
    })

    socketRef.current = socket

    // Connection events
    socket.on('connect', () => {
      console.log('Connected to auction socket')
      setState((prev) => ({ ...prev, isConnected: true }))

      // Join room with authentication
      socket.emit('room:join', { token, role })
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from auction socket')
      setState((prev) => ({ ...prev, isConnected: false }))
    })

    socket.on('error', (error: { message: string }) => {
      console.error('Socket error:', error)
      onError?.(error.message)
    })

    // Room events
    socket.on('room:joined', (data: any) => {
      console.log('Joined auction room:', data)
    })

    // Auction state events
    socket.on(
      'auction:state',
      (data: {
        currentLot: AuctionLot | null
        topBid: Bid | null
        leaderboard: LeaderboardEntry[]
      }) => {
        setState((prev) => ({
          ...prev,
          currentLot: data.currentLot,
          topBid: data.topBid,
          leaderboard: data.leaderboard,
        }))
      }
    )

    // Real-time updates
    socket.on('bid:update', (data: { bid: Bid; lot: any }) => {
      setState((prev) => ({
        ...prev,
        topBid: data.bid,
        currentLot: prev.currentLot
          ? {
              ...prev.currentLot,
              currentPrice: data.bid.amount,
            }
          : null,
      }))

      onBidSuccess?.(data.bid)
    })

    socket.on('lot:update', (data: { lot: AuctionLot }) => {
      setState((prev) => ({
        ...prev,
        currentLot: data.lot,
        topBid: null, // Reset for new lot
      }))
    })

    socket.on('lot:result', (data: { lot: any }) => {
      onLotResult?.(data.lot)
    })

    socket.on(
      'timer:update',
      (data: { lotId: string; endTime: Date; extended?: boolean }) => {
        setState((prev) => ({
          ...prev,
          currentLot:
            prev.currentLot?.id === data.lotId
              ? {
                  ...prev.currentLot,
                  endTime: data.endTime,
                }
              : prev.currentLot,
        }))
      }
    )

    socket.on('leaderboard:update', (leaderboard: LeaderboardEntry[]) => {
      setState((prev) => ({ ...prev, leaderboard }))
    })

    socket.on('auction:complete', () => {
      setState((prev) => ({
        ...prev,
        currentLot: null,
        timeRemaining: 0,
      }))
    })

    // Bid error events
    socket.on('bid:error', (error: { message: string }) => {
      onError?.(error.message)
    })

    return () => {
      socket.disconnect()
    }
  }, [tournamentShortId, role, token, onError, onBidSuccess, onLotResult])

  // Place bid function
  const placeBid = useCallback(
    (amount: number, clubId: string) => {
      if (!socketRef.current || !state.currentLot) {
        onError?.('Not connected or no active lot')
        return
      }

      socketRef.current.emit('bid:place', {
        amount,
        lotId: state.currentLot.id,
        clubId,
      })
    },
    [state.currentLot, onError]
  )

  // Next lot function (tournament owner only)
  const nextLot = useCallback(() => {
    if (!socketRef.current) {
      onError?.('Not connected')
      return
    }

    if (role !== 'tournament_owner') {
      onError?.('Only tournament owner can control auction')
      return
    }

    socketRef.current.emit('lot:next')
  }, [role, onError])

  // Utility functions
  const getMinimumBid = useCallback(() => {
    if (!state.currentLot) return 0
    return state.currentLot.currentPrice + 10 // Assuming 10 is the increment
  }, [state.currentLot])

  const isLotActive = useCallback(() => {
    return state.currentLot && state.timeRemaining > 0
  }, [state.currentLot, state.timeRemaining])

  const formatTimeRemaining = useCallback(() => {
    const minutes = Math.floor(state.timeRemaining / 60)
    const seconds = state.timeRemaining % 60
    return `${minutes}:${seconds.toString().padStart(2, '0')}`
  }, [state.timeRemaining])

  return {
    // State
    ...state,

    // Actions
    placeBid,
    nextLot,

    // Utilities
    getMinimumBid,
    isLotActive,
    formatTimeRemaining,

    // Connection status
    isConnected: state.isConnected,
  }
}
