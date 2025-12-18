import connectToDatabase from '../lib/db/mongodb'
import User from '../models/User'
import bcrypt from 'bcryptjs'

const exampleUsers = [
  {
    name: 'Tournament Owner',
    email: 'tournament@criclive.com',
    password: 'password123',
    role: 'tournament_owner' as const,
    description: 'Can create and manage tournaments'
  },
  {
    name: 'Club Owner',
    email: 'club@criclive.com',
    password: 'password123',
    role: 'club_owner' as const,
    description: 'Can manage clubs and teams'
  },
  {
    name: 'Viewer',
    email: 'viewer@criclive.com',
    password: 'password123',
    role: 'viewer' as const,
    description: 'Can view tournaments and matches'
  },
  {
    name: 'Admin User',
    email: 'admin@criclive.com',
    password: 'password123',
    role: 'tournament_owner' as const,
    description: 'Full access user for testing'
  }
]

async function seedUsers() {
  try {
    console.log('🌱 Starting user seeding...')
    
    await connectToDatabase()
    
    for (const userData of exampleUsers) {
      // Check if user already exists
      const existingUser = await User.findOne({ email: userData.email })
      
      if (existingUser) {
        console.log(`⚠️  User ${userData.email} already exists, skipping...`)
        continue
      }
      
      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 12)
      
      // Create user
      const user = await User.create({
        name: userData.name,
        email: userData.email,
        password: hashedPassword,
        role: userData.role,
        isActive: true
      })
      
      console.log(`✅ Created user: ${userData.name} (${userData.email}) - Role: ${userData.role}`)
      console.log(`   Description: ${userData.description}`)
    }
    
    console.log('\n🎉 User seeding completed!')
    console.log('\n📋 Test Credentials:')
    console.log('='.repeat(50))
    
    exampleUsers.forEach(user => {
      console.log(`\n👤 ${user.name}`)
      console.log(`   Email: ${user.email}`)
      console.log(`   Password: ${user.password}`)
      console.log(`   Role: ${user.role}`)
      console.log(`   Access: ${user.description}`)
    })
    
    console.log('\n🔗 API Endpoints:')
    console.log('='.repeat(50))
    console.log('POST /api/auth/jwt/register - Register new user')
    console.log('POST /api/auth/jwt/login - Login with credentials')
    console.log('GET  /api/auth/jwt/me - Get current user info')
    console.log('GET  /api/auth/jwt/admin - Admin-only access')
    
    console.log('\n🚀 Ready for testing!')
    
  } catch (error) {
    console.error('❌ Seeding error:', error)
  } finally {
    process.exit(0)
  }
}

// Run the seeding
seedUsers()

