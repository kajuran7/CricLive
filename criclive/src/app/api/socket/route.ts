import { NextRequest, NextResponse } from 'next/server'
import { Server } from 'socket.io'
import { AuctionSocketServer } from '@/lib/socket/server'

let io: Server | undefined

export async function GET(req: NextRequest) {
  if (!io) {
    console.log('Initializing Socket.IO server...')

    const httpServer = (global as any).httpServer
    if (!httpServer) {
      return NextResponse.json(
        { error: 'HTTP server not available' },
        { status: 500 }
      )
    }

    io = AuctionSocketServer.getInstance(httpServer) as unknown as Server
    console.log('Socket.IO server initialized')
  }

  return NextResponse.json({ message: 'Socket.IO server is running' })
}

export async function POST(req: NextRequest) {
  // Handle Socket.IO initialization from client
  return NextResponse.json({ message: 'Socket.IO endpoint' })
}
