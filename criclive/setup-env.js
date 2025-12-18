const fs = require('fs');
const path = require('path');

const envContent = `# Database - MongoDB Atlas (Replace with your actual connection string)
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority

# JWT Configuration
NEXTAUTH_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-chars-long-for-security
NEXTAUTH_URL=http://localhost:3000

# App Configuration
NODE_ENV=development

# Optional: Email Configuration (for future features)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@criclive.com

# Optional: Payment Configuration (Stripe)
STRIPE_SECRET_KEY=sk_test_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_your_stripe_publishable_key

# Optional: QR Code Generation
QR_BASE_URL=http://localhost:3000

# Optional: Socket.IO Configuration
SOCKET_URL=http://localhost:3000

# Optional: Rate limiting
RATE_LIMIT_ENABLED=true
RATE_LIMIT_REQUESTS_PER_MINUTE=100

# Development flags
NEXT_PUBLIC_DEBUG=true
`;

const envPath = path.join(__dirname, '.env.local');

try {
  fs.writeFileSync(envPath, envContent);
  console.log('✅ .env.local file created successfully!');
  console.log('\n📝 Next steps:');
  console.log('1. Edit .env.local and replace MONGODB_URI with your MongoDB Atlas connection string');
  console.log('2. Update NEXTAUTH_SECRET with a secure random string (at least 32 characters)');
  console.log('3. Run: npm run seed-users');
  console.log('4. Run: npm run dev');
  console.log('\n🔗 MongoDB Atlas Setup Guide: MONGODB_ATLAS_SETUP.md');
} catch (error) {
  console.error('❌ Error creating .env.local file:', error.message);
  console.log('\n📝 Manual setup:');
  console.log('1. Create a file named .env.local in the project root');
  console.log('2. Copy the content above into the file');
  console.log('3. Update the MONGODB_URI and NEXTAUTH_SECRET values');
}

