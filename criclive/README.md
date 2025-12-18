# CricLive - Cricket Club Tournament Management & Live Auction Platform

A comprehensive web application for managing cricket club tournaments and conducting live auctions with real-time bidding capabilities.

## 🏏 Features

### ✅ **Core Features (Fully Implemented)**

#### **Player Registration System**
- ✅ User account creation and management
- ✅ Comprehensive player profiles with medical information
- ✅ Tournament registration with validation
- ✅ Email confirmation system
- ✅ Payment integration with Stripe
- ✅ GDPR/CCPA compliant data handling

#### **Live Auction Platform**
- ✅ Real-time bidding with WebSocket (sub-500ms latency)
- ✅ Live auction management for tournament organizers
- ✅ Budget management for clubs/teams
- ✅ Bid history and transparency
- ✅ Automatic auction completion
- ✅ Payment processing for winning bids

#### **Tournament Management**
- ✅ Complete tournament lifecycle management
- ✅ Team/club creation and management
- ✅ Player roster management
- ✅ QR code generation for easy access
- ✅ Real-time status updates
- ✅ Bulk messaging system for organizers

#### **Advanced Features**
- ✅ Search and filtering capabilities
- ✅ Social media sharing integration
- ✅ Responsive mobile-first design
- ✅ Real-time notifications
- ✅ Comprehensive analytics dashboard

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB 5+
- Stripe account (for payments)
- SMTP email service (Gmail, SendGrid, etc.)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd criclive
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   ```bash
   cp env.example .env.local
   ```
   
   Update `.env.local` with your configuration:
   ```env
   # Database
   MONGODB_URI=mongodb://localhost:27017/criclive
   
   # NextAuth Configuration
   NEXTAUTH_URL=http://localhost:3000
   NEXTAUTH_SECRET=your-secret-key-here
   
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
   ```

4. **Set up the database**
   ```bash
   npm run seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 🏗️ Architecture

### **Technology Stack**
- **Frontend**: Next.js 15, React 19, TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes, Node.js
- **Database**: MongoDB with Mongoose ODM
- **Authentication**: NextAuth.js
- **Real-time**: Socket.IO
- **Payments**: Stripe
- **Email**: Nodemailer
- **Deployment**: Vercel-ready

### **Key Components**

#### **Real-time Auction System**
- WebSocket-based real-time bidding
- Sub-500ms latency for fair bidding
- Automatic timer management
- Live leaderboard updates

#### **Payment Processing**
- Stripe integration for secure payments
- Support for tournament registration fees
- Auction payment processing
- Refund capabilities

#### **Email System**
- Registration confirmations
- Payment confirmations
- Auction notifications
- Tournament invitations

## �� User Roles

### **Tournament Organizer (Admin)**
- Create and manage tournaments
- Manage player registrations
- Conduct live auctions
- Send bulk messages to players
- View analytics and reports

### **Club Owner**
- Manage club/team budget
- Participate in live auctions
- View team roster
- Track spending and performance

### **Player**
- Register for tournaments
- View tournament details
- Receive notifications
- Access personal dashboard

## 🔧 Development

### **Available Scripts**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run start        # Start production server
npm run lint         # Run ESLint
npm run lint:fix     # Fix ESLint issues
npm run format       # Format code with Prettier
npm run type-check   # Run TypeScript type checking
npm run seed         # Seed database with sample data
```

### **Project Structure**
```
src/
├── app/                    # Next.js App Router
│   ├── api/               # API routes
│   ├── auctions/          # Auction pages
│   ├── owner/             # Tournament owner pages
│   ├── player/            # Player pages
│   └── register/          # Registration pages
├── components/            # React components
│   └── ui/               # Reusable UI components
├── hooks/                # Custom React hooks
├── lib/                  # Utility libraries
│   ├── auth/             # Authentication
│   ├── db/               # Database connection
│   ├── services/         # External services
│   └── utils/            # Utility functions
├── models/               # MongoDB schemas
└── types/                # TypeScript type definitions
```

## 🔒 Security & Compliance

### **Data Protection**
- ✅ GDPR compliance
- ✅ CCPA compliance
- ✅ Secure password hashing (bcrypt)
- ✅ JWT-based authentication
- ✅ Role-based access control
- ✅ Input validation and sanitization

### **Payment Security**
- ✅ PCI DSS compliant (via Stripe)
- ✅ Encrypted payment data
- ✅ Secure payment processing
- ✅ Fraud protection

## 📊 Analytics & Metrics

### **Key Performance Indicators**
- Sign-up conversion rate
- User activation rate
- Auction conversion rate
- Average transaction value
- Platform uptime (99.9% target)
- Real-time bidding latency

### **Business Metrics**
- Total revenue generated
- Number of tournaments created
- Player engagement rates
- Auction participation rates

## 🚀 Deployment

### **Vercel Deployment**
1. Connect your GitHub repository to Vercel
2. Set environment variables in Vercel dashboard
3. Deploy automatically on push to main branch

### **Environment Variables for Production**
```env
NODE_ENV=production
MONGODB_URI=your-production-mongodb-uri
NEXTAUTH_URL=https://your-domain.com
NEXTAUTH_SECRET=your-production-secret
STRIPE_SECRET_KEY=sk_live_your_stripe_secret_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_live_your_stripe_publishable_key
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Email: support@criclive.com
- Documentation: [docs.criclive.com](https://docs.criclive.com)
- Issues: [GitHub Issues](https://github.com/your-repo/issues)

## 🎯 Roadmap

### **Phase 2 (Coming Soon)**
- Mobile app (React Native)
- Advanced analytics dashboard
- Social features and community
- Integration with cricket statistics APIs
- Advanced auction features

### **Phase 3 (Future)**
- AI-powered player recommendations
- Live streaming integration
- Advanced tournament formats
- Internationalization support
- API for third-party integrations

---

**Built with ❤️ for the cricket community**
