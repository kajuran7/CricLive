import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI!

if (!MONGODB_URI) {
  throw new Error('Please define the MONGODB_URI environment variable')
}

interface MongooseConnection {
  conn: typeof mongoose | null
  promise: Promise<typeof mongoose> | null
}

declare global {
  // eslint-disable-next-line no-var
  var mongoose: MongooseConnection | undefined
}

let cached = global.mongoose

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null }
}

// Type assertion to handle the undefined case
const connection = cached as MongooseConnection

/**
 * Enhanced MongoDB Atlas connection with monitoring and error handling
 */
async function connectToMongoDBAtlas() {
  if (connection.conn) {
    console.log('📡 Using existing MongoDB Atlas connection')
    return connection.conn
  }

  if (!connection.promise) {
    const opts = {
      bufferCommands: false,
      maxPoolSize: 10, // Maintain up to 10 socket connections
      serverSelectionTimeoutMS: 5000, // Keep trying to send operations for 5 seconds
      socketTimeoutMS: 45000, // Close sockets after 45 seconds of inactivity
      family: 4, // Use IPv4, skip trying IPv6
      retryWrites: true,
      w: 'majority',
    }

    console.log('🚀 Connecting to MongoDB Atlas...')
    
    connection.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log('✅ Successfully connected to MongoDB Atlas')
        
        // Set up connection event listeners
        mongoose.connection.on('connected', () => {
          console.log('📡 MongoDB Atlas connection established')
        })

        mongoose.connection.on('error', (err) => {
          console.error('❌ MongoDB Atlas connection error:', err)
        })

        mongoose.connection.on('disconnected', () => {
          console.log('🔌 MongoDB Atlas connection disconnected')
        })

        // Graceful shutdown
        process.on('SIGINT', async () => {
          await mongoose.connection.close()
          console.log('🛑 MongoDB Atlas connection closed through app termination')
          process.exit(0)
        })

        return mongoose
      })
      .catch((error) => {
        console.error('❌ Failed to connect to MongoDB Atlas:', error)
        throw error
      })
  }

  try {
    connection.conn = await connection.promise
  } catch (e) {
    connection.promise = null
    console.error('❌ MongoDB Atlas connection failed:', e)
    throw e
  }

  return connection.conn
}

/**
 * Test the MongoDB Atlas connection
 */
export async function testMongoDBAtlasConnection() {
  try {
    const conn = await connectToMongoDBAtlas()
    const adminDb = conn.connection.db.admin()
    const result = await adminDb.ping()
    
    if (result.ok === 1) {
      console.log('✅ MongoDB Atlas connection test successful')
      return true
    } else {
      console.error('❌ MongoDB Atlas connection test failed')
      return false
    }
  } catch (error) {
    console.error('❌ MongoDB Atlas connection test error:', error)
    return false
  }
}

/**
 * Get connection status
 */
export function getConnectionStatus() {
  if (!connection.conn) {
    return 'disconnected'
  }
  
  const readyState = connection.conn.connection.readyState
  switch (readyState) {
    case 0:
      return 'disconnected'
    case 1:
      return 'connected'
    case 2:
      return 'connecting'
    case 3:
      return 'disconnecting'
    default:
      return 'unknown'
  }
}

export default connectToMongoDBAtlas
