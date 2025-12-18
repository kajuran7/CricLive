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
 * Connect to MongoDB (supports both local and Atlas)
 */
async function connectToDatabase() {
  if (connection.conn) {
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
      w: 'majority' as const,
    }

    // Check if we're connecting to Atlas or local MongoDB
    const isAtlas = MONGODB_URI.includes('mongodb+srv://')
    
    console.log(`🚀 Connecting to ${isAtlas ? 'MongoDB Atlas' : 'local MongoDB'}...`)
    
    connection.promise = mongoose
      .connect(MONGODB_URI, opts)
      .then((mongoose) => {
        console.log(`✅ Successfully connected to ${isAtlas ? 'MongoDB Atlas' : 'local MongoDB'}`)
        
        // Set up connection event listeners
        mongoose.connection.on('connected', () => {
          console.log(`📡 ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} connection established`)
        })

        mongoose.connection.on('error', (err) => {
          console.error(`❌ ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} connection error:`, err)
        })

        mongoose.connection.on('disconnected', () => {
          console.log(`🔌 ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} connection disconnected`)
        })

        // Graceful shutdown
        process.on('SIGINT', async () => {
          await mongoose.connection.close()
          console.log(`🛑 ${isAtlas ? 'MongoDB Atlas' : 'MongoDB'} connection closed through app termination`)
          process.exit(0)
        })

        return mongoose
      })
      .catch((error) => {
        console.error(`❌ Failed to connect to ${isAtlas ? 'MongoDB Atlas' : 'local MongoDB'}:`, error)
        throw error
      })
  }

  try {
    connection.conn = await connection.promise
  } catch (e) {
    connection.promise = null
    console.error(`❌ ${MONGODB_URI.includes('mongodb+srv://') ? 'MongoDB Atlas' : 'MongoDB'} connection failed:`, e)
    throw e
  }

  return connection.conn
}

export default connectToDatabase
