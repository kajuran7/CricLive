import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import connectToDatabase from '@/lib/db/mongodb'
import Tournament from '@/models/Tournament'
import User from '@/models/User'
import InviteToken from '@/models/InviteToken'
import { qrGenerator } from '@/lib/qr/generator'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const type = searchParams.get('type')

    if (!type || !['registration', 'auction'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid QR type. Must be registration or auction' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const resolvedParams = await params
    const tournament = await Tournament.findById(resolvedParams.id).populate(
      'owner'
    )
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Check if user is the tournament owner
    const user = await User.findOne({ email: session.user.email })
    if (
      !user ||
      (tournament.owner as any)._id.toString() !== (user as any)._id.toString()
    ) {
      return NextResponse.json(
        { error: 'Forbidden - Only tournament owner can generate QR codes' },
        { status: 403 }
      )
    }

    // Generate QR code
    const qrBuffer = await qrGenerator.generateQRCode({
      tournamentId: tournament._id.toString(),
      type: type as 'registration' | 'auction',
      expiresInHours: 168, // 7 days
    })

    // Also save the token to database for tracking
    const token = qrGenerator.generateToken({
      tournamentId: tournament._id.toString(),
      type: type as 'registration' | 'auction',
      expiresInHours: 168,
    })

    const inviteToken = new InviteToken({
      tournament: tournament._id,
      type,
      role: 'club_owner',
      token,
      expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000), // 7 days
      isActive: true,
    })

    await inviteToken.save()

    return new NextResponse(qrBuffer as any, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Content-Length': qrBuffer.length.toString(),
        'Cache-Control': 'no-cache',
        'Content-Disposition': `inline; filename="tournament-${tournament.shortId}-${type}-qr.png"`,
      },
    })
  } catch (error) {
    console.error('QR generation error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth()

    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { type } = body

    if (!type || !['registration', 'auction'].includes(type)) {
      return NextResponse.json(
        { error: 'Invalid QR type. Must be registration or auction' },
        { status: 400 }
      )
    }

    await connectToDatabase()

    const resolvedParams = await params
    const tournament = await Tournament.findById(resolvedParams.id).populate(
      'owner'
    )
    if (!tournament) {
      return NextResponse.json(
        { error: 'Tournament not found' },
        { status: 404 }
      )
    }

    // Check if user is the tournament owner
    const user = await User.findOne({ email: session.user.email })
    if (
      !user ||
      (tournament.owner as any)._id.toString() !== (user as any)._id.toString()
    ) {
      return NextResponse.json(
        { error: 'Forbidden - Only tournament owner can regenerate QR codes' },
        { status: 403 }
      )
    }

    // Deactivate old tokens of this type
    await InviteToken.updateMany(
      { tournament: tournament._id, type, isActive: true },
      { isActive: false }
    )

    // Generate new token and QR code
    const token = qrGenerator.generateToken({
      tournamentId: tournament._id.toString(),
      type: type as 'registration' | 'auction',
      expiresInHours: 168,
    })

    const qrUrl = qrGenerator.generateQRUrl({
      tournamentId: tournament._id.toString(),
      type: type as 'registration' | 'auction',
      expiresInHours: 168,
    })

    const inviteToken = new InviteToken({
      tournament: tournament._id,
      type,
      role: 'club_owner',
      token,
      expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000),
      isActive: true,
    })

    await inviteToken.save()

    return NextResponse.json({
      url: qrUrl,
      token,
      expiresAt: inviteToken.expiresAt,
      qrImageUrl: `/api/tournaments/${resolvedParams.id}/qr?type=${type}`,
    })
  } catch (error) {
    console.error('QR regeneration error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
