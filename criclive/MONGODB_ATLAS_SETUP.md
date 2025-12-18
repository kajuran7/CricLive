# MongoDB Atlas Setup Guide for CricLive

This guide will help you set up MongoDB Atlas as your database for the CricLive application.

## 🗄️ Step 1: Create MongoDB Atlas Account

1. **Visit MongoDB Atlas**: Go to [https://www.mongodb.com/atlas](https://www.mongodb.com/atlas)
2. **Sign up/Login**: Create a new account or sign in to your existing account
3. **Create a new project**: Click "New Project" and name it "CricLive"

## 🚀 Step 2: Create a Database Cluster

1. **Choose a plan**: Select the "FREE" tier (M0) for development
2. **Select cloud provider**: Choose AWS, Google Cloud, or Azure (AWS is recommended)
3. **Select region**: Choose a region close to your users
4. **Click "Create"**: This will create your cluster (takes 2-3 minutes)

## 👤 Step 3: Configure Database Access

1. **Go to "Database Access"** in the left sidebar
2. **Click "Add New Database User"**
3. **Choose "Password" authentication**
4. **Create username and password** (save these securely!)
5. **Select "Read and write to any database"**
6. **Click "Add User"**

## 🌐 Step 4: Configure Network Access

1. **Go to "Network Access"** in the left sidebar
2. **Click "Add IP Address"**
3. **For development**: Click "Allow Access from Anywhere" (0.0.0.0/0)
4. **For production**: Add your specific IP addresses
5. **Click "Confirm"**

## 🔗 Step 5: Get Your Connection String

1. **Go to "Database"** in the left sidebar
2. **Click "Connect"** on your cluster
3. **Choose "Connect your application"**
4. **Copy the connection string**

## ⚙️ Step 6: Configure Environment Variables

Create a `.env.local` file in your project root with the following content:

```bash
# Database - MongoDB Atlas
# Replace <username>, <password>, <cluster-url>, and <database-name> with your actual values
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-chars

# Email Configuration (optional for development)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@criclive.com

# Payment Configuration (Stripe) - optional for development
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# QR Code Generation
QR_BASE_URL=http://localhost:3000

# Socket.IO Configuration
SOCKET_URL=http://localhost:3000

# Development flags
NODE_ENV=development
NEXT_PUBLIC_DEBUG=true

# Rate limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=100
```

## 🧪 Step 7: Test Your Connection

Run the following command to test your MongoDB Atlas connection:

```bash
npm run test-atlas
```

You should see output like:
```
🧪 Testing MongoDB Atlas Connection...
📊 Current connection status: disconnected
🚀 Connecting to MongoDB Atlas...
✅ Successfully connected to MongoDB Atlas
✅ MongoDB Atlas connection test successful
🎉 Your application is ready to use MongoDB Atlas!
```

## 🗃️ Step 8: Seed Your Database

After confirming the connection works, seed your database with sample data:

```bash
npm run seed
```

## 🔧 Troubleshooting

### Common Issues:

1. **Connection Timeout**
   - Check your network access settings in Atlas
   - Ensure your IP is whitelisted
   - Verify your connection string is correct

2. **Authentication Failed**
   - Double-check your username and password
   - Ensure the user has the correct permissions
   - URL-encode special characters in your password

3. **Network Access Denied**
   - Add your IP address to the whitelist
   - For development, you can allow access from anywhere (0.0.0.0/0)

### Connection String Format:

Your connection string should look like this:
```
mongodb+srv://username:password@cluster-name.xxxxx.mongodb.net/database-name?retryWrites=true&w=majority
```

## 🚀 Production Deployment

For production deployment:

1. **Use a paid MongoDB Atlas cluster** (M10 or higher recommended)
2. **Set up proper network access** with specific IP addresses
3. **Use environment-specific connection strings**
4. **Enable MongoDB Atlas monitoring and alerts**
5. **Set up automated backups**

## 📊 Monitoring

MongoDB Atlas provides built-in monitoring:

1. **Performance Advisor**: Identifies slow queries
2. **Real-time metrics**: Monitor your cluster performance
3. **Alerts**: Set up notifications for important events
4. **Logs**: Access detailed operation logs

## 🔒 Security Best Practices

1. **Use strong passwords** for database users
2. **Enable MongoDB Atlas security features**:
   - Network access controls
   - Database user authentication
   - Encryption at rest
   - Encryption in transit
3. **Regular security audits**
4. **Keep your connection strings secure**

## 📚 Additional Resources

- [MongoDB Atlas Documentation](https://docs.atlas.mongodb.com/)
- [MongoDB Atlas Security](https://docs.atlas.mongodb.com/security/)
- [Connection String Options](https://docs.mongodb.com/manual/reference/connection-string/)

---

**Need help?** Check the MongoDB Atlas documentation or create an issue in the project repository.
