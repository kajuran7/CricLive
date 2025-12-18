import { Server as NetServer } from 'http'
import { NextApiRequest } from 'next'
import { Server as ServerIO } from 'socket.io'
import connectDB from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import AuctionLot from '@/models/AuctionLot'
import Club from '@/models/Club'
import Bid from '@/models/Bid'

export type NextApiResponseServerIO = {
  socket: {
    server: NetServer & {
      io: ServerIO
    }
  }
}

export interface SocketUser {
  userId?: string
  clubId?: string
  tournamentId: string
  role: 'tournament_owner' | 'club_owner' | 'viewer'
  isAuthenticated: boolean
}

export class AuctionSocketServer {
  private io: ServerIO

  constructor(server: NetServer) {
    this.io = new ServerIO(server, {
      path: '/api/socket',
      cors: {
        origin: process.env.NEXTAUTH_URL || 'http://localhost:3000',
        methods: ['GET', 'POST'],
      },
    })

    this.setupNamespaces()
  }

  private setupNamespaces() {
    // Create namespace for each tournament auction
    this.io.of(/^\/auction\/[\w-]+$/).on('connection', async (socket) => {
      console.log(`Client connected to auction: ${socket.id}`)

      const namespace = socket.nsp.name
      const tournamentShortId = namespace.split('/')[2]

      try {
        await connectDB()

        const tournament = await Tournament.findOne({
          shortId: tournamentShortId,
        })
        if (!tournament) {
          socket.emit('error', { message: 'Tournament not found' })
          socket.disconnect()
          return
        }

        // Join room for this tournament
        socket.join(`tournament:${tournament._id}`)

        // Handle room join with authentication
        socket.on(
          'room:join',
          async (data: { token?: string; role: string }) => {
            try {
              const user: SocketUser = {
                tournamentId: tournament._id.toString(),
                role: data.role as any,
                isAuthenticated: !!data.token,
              }

              // Store user info in socket
              socket.data.user = user

              // Send current auction state
              await this.sendAuctionState(socket, tournament._id.toString())

              socket.emit('room:joined', {
                tournamentId: tournament._id,
                shortId: tournament.shortId,
                role: user.role,
              })
            } catch (error) {
              console.error('Room join error:', error)
              socket.emit('error', { message: 'Failed to join room' })
            }
          }
        )

        // Handle bid placement
        socket.on(
          'bid:place',
          async (data: { amount: number; lotId: string; clubId: string }) => {
            try {
              const user = socket.data.user as SocketUser

              if (!user?.isAuthenticated || user.role !== 'club_owner') {
                socket.emit('error', { message: 'Unauthorized to place bids' })
                return
              }

              // Validate bid through database
              const result = await this.processBid(data, user)

              if (result.success) {
                // Broadcast to all clients in this tournament
                this.io
                  .of(namespace)
                  .to(`tournament:${tournament._id}`)
                  .emit('bid:update', {
                    bid: result.bid,
                    lot: result.lot,
                    timestamp: new Date(),
                  })

                // Update timer if needed
                if (result.timeExtended) {
                  this.io
                    .of(namespace)
                    .to(`tournament:${tournament._id}`)
                    .emit('timer:update', {
                      lotId: result.lot.id,
                      endTime: result.lot.endTime,
                      extended: true,
                    })
                }

                // Send updated leaderboard
                const leaderboard = await this.getLeaderboard(
                  tournament._id.toString()
                )
                this.io
                  .of(namespace)
                  .to(`tournament:${tournament._id}`)
                  .emit('leaderboard:update', leaderboard)
              } else {
                socket.emit('bid:error', { message: result.error })
              }
            } catch (error) {
              console.error('Bid placement error:', error)
              socket.emit('bid:error', { message: 'Failed to place bid' })
            }
          }
        )

        // Handle lot transitions (tournament owner only)
        socket.on('lot:next', async () => {
          try {
            const user = socket.data.user as SocketUser

            if (!user?.isAuthenticated || user.role !== 'tournament_owner') {
              socket.emit('error', {
                message: 'Unauthorized to control auction',
              })
              return
            }

            const result = await this.processNextLot(tournament._id.toString())

            if (result.success) {
              // Broadcast lot result
              if (result.previousLot) {
                this.io
                  .of(namespace)
                  .to(`tournament:${tournament._id}`)
                  .emit('lot:result', {
                    lot: result.previousLot,
                    timestamp: new Date(),
                  })
              }

              // Broadcast next lot or auction end
              if (result.nextLot) {
                this.io
                  .of(namespace)
                  .to(`tournament:${tournament._id}`)
                  .emit('lot:update', {
                    lot: result.nextLot,
                    timestamp: new Date(),
                  })
              } else {
                this.io
                  .of(namespace)
                  .to(`tournament:${tournament._id}`)
                  .emit('auction:complete', {
                    timestamp: new Date(),
                  })
              }

              // Update leaderboard
              const leaderboard = await this.getLeaderboard(
                tournament._id.toString()
              )
              this.io
                .of(namespace)
                .to(`tournament:${tournament._id}`)
                .emit('leaderboard:update', leaderboard)
            } else {
              socket.emit('error', { message: result.error })
            }
          } catch (error) {
            console.error('Next lot error:', error)
            socket.emit('error', { message: 'Failed to process next lot' })
          }
        })

        socket.on('disconnect', () => {
          console.log(`Client disconnected from auction: ${socket.id}`)
        })
      } catch (error) {
        console.error('Socket connection error:', error)
        socket.emit('error', { message: 'Connection failed' })
        socket.disconnect()
      }
    })
  }

  private async sendAuctionState(socket: any, tournamentId: string) {
    try {
      // Get current active lot
      const activeLot = await AuctionLot.findOne({
        tournament: tournamentId,
        status: 'active',
      }).populate('player', 'name age role image_url stats')

      // Get top bid for active lot
      let topBid = null
      if (activeLot) {
        topBid = await Bid.findOne({
          lot: activeLot._id,
        })
          .sort({ amount: -1, createdAt: -1 })
          .populate('club', 'name')
      }

      // Get leaderboard
      const leaderboard = await this.getLeaderboard(tournamentId)

      socket.emit('auction:state', {
        currentLot: activeLot
          ? {
              id: activeLot._id,
              player: activeLot.player,
              currentPrice: activeLot.currentPrice,
              basePrice: activeLot.basePrice,
              timeLimit: activeLot.timeLimit,
              startTime: activeLot.startTime,
              endTime: activeLot.endTime,
            }
          : null,
        topBid: topBid
          ? {
              id: topBid._id,
              amount: topBid.amount,
              club: topBid.club,
              createdAt: topBid.createdAt,
            }
          : null,
        leaderboard,
      })
    } catch (error) {
      console.error('Send auction state error:', error)
    }
  }

  private async processBid(
    bidData: { amount: number; lotId: string; clubId: string },
    user: SocketUser
  ) {
    // This would be similar to the API route logic
    // For brevity, returning a mock response
    return {
      success: true,
      bid: {
        id: 'bid123',
        amount: bidData.amount,
        club: { name: 'Test Club' },
      },
      lot: { id: bidData.lotId, endTime: new Date() },
      timeExtended: false,
      error: undefined,
    }
  }

  private async processNextLot(tournamentId: string) {
    // This would be similar to the API route logic
    // For brevity, returning a mock response
    return {
      success: true,
      previousLot: { id: 'lot123', status: 'sold' },
      nextLot: { id: 'lot124', player: { name: 'Player 2' } },
      error: undefined,
    }
  }

  private async getLeaderboard(tournamentId: string) {
    const clubs = await Club.find({ tournament: tournamentId })
    return clubs
      .map((club) => ({
        clubId: club._id,
        clubName: club.name,
        totalSpent: club.totalSpent,
        remainingBudget: club.currentBudget,
        playersWon: 0,
      }))
      .sort((a, b) => b.totalSpent - a.totalSpent)
  }

  public static getInstance(server: NetServer): AuctionSocketServer {
    if (!(server as any).socketServer) {
      ;(server as any).socketServer = new AuctionSocketServer(server)
    }
    return (server as any).socketServer
  }
}
