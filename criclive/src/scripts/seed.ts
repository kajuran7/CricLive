import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import connectDB from '../lib/db/mongodb'
import User from '../models/User'
import Tournament from '../models/Tournament'
import Club from '../models/Club'
import Player from '../models/Player'
import InviteToken from '../models/InviteToken'
import { qrGenerator } from '../lib/qr/generator'

async function seedDatabase() {
  try {
    console.log('🌱 Starting database seeding...')

    await connectDB()

    // Clear existing data
    console.log('🧹 Clearing existing data...')
    await User.deleteMany({})
    await Tournament.deleteMany({})
    await Club.deleteMany({})
    await Player.deleteMany({})
    await InviteToken.deleteMany({})

    // Create secure users with proper passwords
    console.log('👤 Creating secure users...')
    
    // Tournament owner
    const tournamentOwnerPassword = 'Tournament@Secure123!'
    const hashedTournamentPassword = await bcrypt.hash(tournamentOwnerPassword, 12)
    const tournamentOwner = new User({
      email: 'tournament@criclive.dev',
      name: 'Tournament Owner',
      password: hashedTournamentPassword,
      role: 'tournament_owner',
      isActive: true,
    })
    await tournamentOwner.save()

    // Club owner 1
    const clubOwner1Password = 'Club1@Secure123!'
    const hashedClub1Password = await bcrypt.hash(clubOwner1Password, 12)
    const clubOwner1 = new User({
      email: 'club1@criclive.dev',
      name: 'Club Owner 1',
      password: hashedClub1Password,
      role: 'club_owner',
      isActive: true,
    })
    await clubOwner1.save()

    // Club owner 2
    const clubOwner2Password = 'Club2@Secure123!'
    const hashedClub2Password = await bcrypt.hash(clubOwner2Password, 12)
    const clubOwner2 = new User({
      email: 'club2@criclive.dev',
      name: 'Club Owner 2',
      password: hashedClub2Password,
      role: 'club_owner',
      isActive: true,
    })
    await clubOwner2.save()

    // Create tournament
    console.log('🏆 Creating tournament...')
    const tournament = new Tournament({
      name: 'Premier Cricket League 2024',
      shortId: 'pcl2024',
      owner: tournamentOwner._id,
      status: 'open_registration',
      budgetPerClub: 10000,
      maxPlayersPerClub: 15,
      description:
        'The premier cricket tournament featuring the best local clubs and players.',
      auctionSettings: {
        baseBid: 100,
        incrementAmount: 50,
        timeLimitPerBid: 30,
      },
    })
    await tournament.save()

    // Add tournament to owner's tournaments
    tournamentOwner.tournaments.push(tournament._id as any)
    await tournamentOwner.save()

    // Create clubs
    console.log('🏏 Creating clubs...')
    const club1 = new Club({
      name: 'Mumbai Tigers',
      owner: clubOwner1._id,
      tournament: tournament._id,
      currentBudget: 10000,
      totalSpent: 0,
    })
    await club1.save()

    const club2 = new Club({
      name: 'Delhi Warriors',
      owner: clubOwner2._id,
      tournament: tournament._id,
      currentBudget: 10000,
      totalSpent: 0,
    })
    await club2.save()

    // Add clubs to tournament and users
    tournament.clubs.push(club1._id as any, club2._id as any)
    await tournament.save()

    clubOwner1.clubs.push(club1._id as any)
    clubOwner1.tournaments.push(tournament._id as any)
    await clubOwner1.save()

    clubOwner2.clubs.push(club2._id as any)
    clubOwner2.tournaments.push(tournament._id as any)
    await clubOwner2.save()

    // Sample players for Club 1
    console.log('⚡ Creating players...')
    const playersData = [
      // Mumbai Tigers players
      {
        name: 'Rohit Sharma',
        age: 32,
        role: 'Batsman',
        club: club1._id,
        stats: { matches: 150, runs: 8500, wickets: 5, average: 42.5 },
      },
      {
        name: 'Jasprit Bumrah',
        age: 28,
        role: 'Bowler',
        club: club1._id,
        stats: { matches: 120, runs: 500, wickets: 180, average: 22.3 },
      },
      {
        name: 'Hardik Pandya',
        age: 29,
        role: 'All-Rounder',
        club: club1._id,
        stats: { matches: 100, runs: 3200, wickets: 85, average: 35.8 },
      },
      {
        name: 'Rishabh Pant',
        age: 25,
        role: 'Wicket-Keeper',
        club: club1._id,
        stats: { matches: 80, runs: 3800, wickets: 0, average: 38.5 },
      },

      // Delhi Warriors players
      {
        name: 'Virat Kohli',
        age: 34,
        role: 'Batsman',
        club: club2._id,
        stats: { matches: 200, runs: 12000, wickets: 2, average: 52.1 },
      },
      {
        name: 'Mohammed Shami',
        age: 31,
        role: 'Bowler',
        club: club2._id,
        stats: { matches: 140, runs: 600, wickets: 220, average: 24.2 },
      },
      {
        name: 'Ravindra Jadeja',
        age: 33,
        role: 'All-Rounder',
        club: club2._id,
        stats: { matches: 160, runs: 4500, wickets: 195, average: 31.7 },
      },

      // Unassigned players (for auction)
      {
        name: 'KL Rahul',
        age: 30,
        role: 'Wicket-Keeper',
        club: null,
        stats: { matches: 90, runs: 4200, wickets: 0, average: 41.2 },
      },
      {
        name: 'Yuzvendra Chahal',
        age: 32,
        role: 'Bowler',
        club: null,
        stats: { matches: 110, runs: 200, wickets: 150, average: 26.8 },
      },
      {
        name: 'Shikhar Dhawan',
        age: 36,
        role: 'Batsman',
        club: null,
        stats: { matches: 140, runs: 6800, wickets: 1, average: 42.1 },
      },
      {
        name: 'Washington Sundar',
        age: 23,
        role: 'All-Rounder',
        club: null,
        stats: { matches: 50, runs: 1200, wickets: 45, average: 28.5 },
      },
      {
        name: 'Ishan Kishan',
        age: 24,
        role: 'Wicket-Keeper',
        club: null,
        stats: { matches: 40, runs: 1800, wickets: 0, average: 36.0 },
      },
    ]

    const players = []
    for (const playerData of playersData) {
      const player = new Player({
        ...playerData,
        tournament: tournament._id,
        status: 'approved', // Auto-approve for demo
      })
      await player.save()
      players.push(player)

      // Add to tournament
      tournament.players.push(player._id)

      // Add to club if assigned
      if (player.club) {
        const club = await Club.findById(player.club)
        if (club) {
          club.players.push(player._id)
          await club.save()
        }
      }
    }

    await tournament.save()

    // Create invite tokens
    console.log('🎟️ Creating invite tokens...')

    // Registration invite token
    const registrationToken = qrGenerator.generateToken({
      tournamentId: tournament._id.toString(),
      type: 'registration',
      expiresInHours: 168, // 7 days
    })

    const regInvite = new InviteToken({
      tournament: tournament._id,
      type: 'registration',
      role: 'club_owner',
      token: registrationToken,
      expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000),
      isActive: true,
    })
    await regInvite.save()

    // Auction invite token
    const auctionToken = qrGenerator.generateToken({
      tournamentId: tournament._id.toString(),
      type: 'auction',
      expiresInHours: 168,
    })

    const auctionInvite = new InviteToken({
      tournament: tournament._id,
      type: 'auction',
      role: 'club_owner',
      token: auctionToken,
      expiresAt: new Date(Date.now() + 168 * 60 * 60 * 1000),
      isActive: true,
    })
    await auctionInvite.save()

    console.log('✅ Database seeding completed successfully!')
    console.log('\n📊 Seeded data summary:')
    console.log(`• Users: ${await User.countDocuments()}`)
    console.log(`• Tournaments: ${await Tournament.countDocuments()}`)
    console.log(`• Clubs: ${await Club.countDocuments()}`)
    console.log(`• Players: ${await Player.countDocuments()}`)
    console.log(`• Invite Tokens: ${await InviteToken.countDocuments()}`)

    console.log('\n🔗 Test URLs:')
    const baseUrl = process.env.NEXTAUTH_URL || 'http://localhost:3000'
    console.log(`• Tournament Page: ${baseUrl}/t/pcl2024`)
    console.log(
      `• Registration QR: ${baseUrl}/invite?token=${registrationToken}&type=registration`
    )
    console.log(
      `• Auction QR: ${baseUrl}/invite?token=${auctionToken}&type=auction`
    )

    console.log('\n👥 Test Accounts (Use these secure passwords):')
    console.log('• Tournament Owner: tournament@criclive.dev / Tournament@Secure123!')
    console.log('• Club Owner 1: club1@criclive.dev / Club1@Secure123!')
    console.log('• Club Owner 2: club2@criclive.dev / Club2@Secure123!')
    console.log('\n⚠️  IMPORTANT: These are development passwords. Change them in production!')
  } catch (error) {
    console.error('❌ Seeding failed:', error)
    throw error
  } finally {
    await mongoose.connection.close()
    console.log('🔒 Database connection closed')
  }
}

// Run the seeder
if (require.main === module) {
  seedDatabase()
    .then(() => {
      console.log('🎉 Seeding process completed')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Seeding process failed:', error)
      process.exit(1)
    })
}

export default seedDatabase
