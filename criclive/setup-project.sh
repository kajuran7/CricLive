#!/bin/bash

# CricLive Project Setup Script
# This script will create the complete project structure

echo "🚀 Setting up CricLive Project Structure..."

# Create main directories
mkdir -p src/app/{api/{auth,tournaments,players,auctions,payments,socket},(auth),(dashboard),tournaments,auctions,admin}
mkdir -p src/components/{ui,forms,layout,dashboard,auction}
mkdir -p src/lib/{auth,db,services,utils,validations}
mkdir -p src/hooks
mkdir -p src/types
mkdir -p src/scripts
mkdir -p public/{images,icons}
mkdir -p docs
mkdir -p config

echo "✅ Directory structure created"

# Create essential files
touch src/app/layout.tsx
touch src/app/page.tsx
touch src/app/globals.css
touch src/app/loading.tsx
touch src/app/error.tsx
touch src/app/not-found.tsx

# Create API route files
touch src/app/api/auth/[...nextauth]/route.ts
touch src/app/api/tournaments/route.ts
touch src/app/api/players/route.ts
touch src/app/api/auctions/route.ts
touch src/app/api/payments/route.ts
touch src/app/api/socket/route.ts

# Create component files
touch src/components/ui/Button.tsx
touch src/components/ui/Input.tsx
touch src/components/ui/Card.tsx
touch src/components/ui/Modal.tsx
touch src/components/ui/Badge.tsx
touch src/components/forms/LoginForm.tsx
touch src/components/forms/RegistrationForm.tsx
touch src/components/layout/Header.tsx
touch src/components/layout/Sidebar.tsx
touch src/components/layout/Footer.tsx

# Create lib files
touch src/lib/auth/auth.config.ts
touch src/lib/auth/index.ts
touch src/lib/db/mongodb.ts
touch src/lib/db/mongodb-atlas.ts
touch src/lib/services/email.ts
touch src/lib/services/payment.ts
touch src/lib/utils/logger.ts
touch src/lib/utils/api.ts
touch src/lib/validations/schemas.ts

# Create model files
touch src/models/User.ts
touch src/models/Tournament.ts
touch src/models/Player.ts
touch src/models/Club.ts
touch src/models/Auction.ts
touch src/models/AuctionLot.ts
touch src/models/Bid.ts
touch src/models/Payment.ts
touch src/models/InviteToken.ts

# Create hook files
touch src/hooks/useAuth.ts
touch src/hooks/useTournaments.ts
touch src/hooks/useAuctions.ts
touch src/hooks/useSocket.ts

# Create type files
touch src/types/index.ts
touch src/types/next-auth.d.ts
touch src/types/api.ts

# Create script files
touch src/scripts/seed.ts
touch src/scripts/test-atlas-connection.ts
touch src/scripts/migrate.ts

# Create config files
touch config/database.ts
touch config/auth.ts
touch config/email.ts
touch config/payment.ts

# Create documentation files
touch docs/API.md
touch docs/DEPLOYMENT.md
touch docs/DEVELOPMENT.md
touch docs/TROUBLESHOOTING.md

echo "✅ Essential files created"

# Create environment template
cat > .env.local.template << 'EOF'
# Database - MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority

# NextAuth Configuration
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-chars

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password
SMTP_FROM=noreply@criclive.com

# Payment Configuration (Stripe)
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
EOF

echo "✅ Environment template created"

# Update package.json scripts
echo "📦 Updating package.json scripts..."

# Create a temporary package.json with updated scripts
cat > package.json.temp << 'EOF'
{
  "name": "criclive",
  "version": "1.0.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "lint:fix": "next lint --fix",
    "format": "prettier --write .",
    "type-check": "tsc --noEmit",
    "seed": "tsx src/scripts/seed.ts",
    "test-atlas": "tsx src/scripts/test-atlas-connection.ts",
    "migrate": "tsx src/scripts/migrate.ts",
    "test": "jest",
    "test:watch": "jest --watch",
    "test:coverage": "jest --coverage",
    "setup": "bash setup-project.sh"
  },
  "dependencies": {
    "@stripe/react-stripe-js": "^3.9.0",
    "@stripe/stripe-js": "^7.8.0",
    "@types/nodemailer": "^6.4.17",
    "bcryptjs": "^2.4.3",
    "clsx": "^2.1.1",
    "jsonwebtoken": "^9.0.2",
    "lucide-react": "^0.539.0",
    "mongoose": "^8.17.1",
    "nanoid": "^5.0.0",
    "next": "15.4.6",
    "next-auth": "^5.0.0-beta.29",
    "nodemailer": "^6.10.1",
    "qrcode": "^1.5.3",
    "qrcode.react": "^4.1.0",
    "react": "19.1.0",
    "react-dom": "19.1.0",
    "socket.io": "^4.8.1",
    "socket.io-client": "^4.8.1",
    "stripe": "^18.4.0",
    "tailwind-merge": "^2.6.0",
    "typescript": "^5",
    "zod": "^3.22.4"
  },
  "devDependencies": {
    "@types/bcryptjs": "^2.4.6",
    "@types/jsonwebtoken": "^9.0.5",
    "@types/node": "^20",
    "@types/qrcode": "^1.5.5",
    "@types/react": "^19",
    "@types/react-dom": "^19",
    "autoprefixer": "^10.4.21",
    "eslint": "^8",
    "eslint-config-next": "15.4.6",
    "eslint-config-prettier": "^9.1.0",
    "postcss": "^8.5.6",
    "prettier": "^3.3.3",
    "prettier-plugin-tailwindcss": "^0.6.6",
    "tailwindcss": "^3.4.17",
    "tsx": "^4.20.3"
  }
}
EOF

echo "✅ Package.json updated"

# Create README with setup instructions
cat > README_SETUP.md << 'EOF'
# CricLive Project Setup

## 🚀 Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Set up environment variables:**
   ```bash
   cp .env.local.template .env.local
   # Edit .env.local with your actual values
   ```

3. **Set up MongoDB Atlas:**
   - Follow the MongoDB Atlas setup guide
   - Update your connection string in .env.local

4. **Test the connection:**
   ```bash
   npm run test-atlas
   ```

5. **Seed the database:**
   ```bash
   npm run seed
   ```

6. **Start development server:**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

The project follows a modular structure:

- `src/app/` - Next.js App Router pages and API routes
- `src/components/` - React components
- `src/lib/` - Utility libraries and services
- `src/models/` - Database models
- `src/hooks/` - Custom React hooks
- `src/types/` - TypeScript type definitions

## 🔧 Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run type-check` - Run TypeScript check
- `npm run seed` - Seed database
- `npm run test-atlas` - Test MongoDB Atlas connection

## 📚 Documentation

- [MongoDB Atlas Setup](./MONGODB_ATLAS_SETUP.md)
- [Project Structure](./PROJECT_STRUCTURE.md)
- [API Documentation](./docs/API.md)
- [Deployment Guide](./docs/DEPLOYMENT.md)

## 🆘 Support

If you encounter any issues:

1. Check the troubleshooting guide
2. Verify your environment variables
3. Test your MongoDB Atlas connection
4. Check the console for error messages
EOF

echo "✅ README created"

echo "🎉 Project structure setup complete!"
echo ""
echo "Next steps:"
echo "1. Run: npm install"
echo "2. Copy .env.local.template to .env.local and configure it"
echo "3. Set up MongoDB Atlas following the guide"
echo "4. Run: npm run test-atlas"
echo "5. Run: npm run seed"
echo "6. Run: npm run dev"
echo ""
echo "📚 Check README_SETUP.md for detailed instructions"
