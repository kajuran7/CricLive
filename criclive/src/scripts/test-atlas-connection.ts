import { testMongoDBAtlasConnection, getConnectionStatus } from '../lib/db/mongodb-atlas'

async function testConnection() {
  console.log('🧪 Testing MongoDB Atlas Connection...')
  console.log('📊 Current connection status:', getConnectionStatus())
  
  try {
    const isConnected = await testMongoDBAtlasConnection()
    
    if (isConnected) {
      console.log('✅ MongoDB Atlas connection test PASSED')
      console.log('🎉 Your application is ready to use MongoDB Atlas!')
    } else {
      console.log('❌ MongoDB Atlas connection test FAILED')
      console.log('🔧 Please check your connection string and network access')
    }
  } catch (error) {
    console.error('💥 Connection test error:', error)
  } finally {
    process.exit(0)
  }
}

// Run the test
testConnection()
