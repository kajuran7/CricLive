# CricLive - Complete Project Structure

## 🏗️ Project Architecture Overview

```
criclive/
├── 📁 src/
│   ├── 📁 app/                    # Next.js App Router
│   │   ├── 📁 api/               # API Routes
│   │   │   ├── 📁 auth/          # Authentication endpoints
│   │   │   ├── 📁 tournaments/   # Tournament management
│   │   │   ├── 📁 players/       # Player management
│   │   │   ├── 📁 auctions/      # Auction system
│   │   │   ├── 📁 payments/      # Payment processing
│   │   │   └── 📁 socket/        # WebSocket endpoints
│   │   ├── 📁 (auth)/            # Authentication pages
│   │   ├── 📁 (dashboard)/       # Dashboard pages
│   │   ├── 📁 tournaments/       # Tournament pages
│   │   ├── 📁 auctions/          # Auction pages
│   │   └── 📁 admin/             # Admin panel
│   ├── 📁 components/            # React Components
│   │   ├── 📁 ui/               # Reusable UI components
│   │   ├── 📁 forms/            # Form components
│   │   ├── 📁 layout/           # Layout components
│   │   ├── 📁 dashboard/        # Dashboard components
│   │   └── 📁 auction/          # Auction-specific components
│   ├── 📁 lib/                  # Utility Libraries
│   │   ├── 📁 auth/             # Authentication utilities
│   │   ├── 📁 db/               # Database utilities
│   │   ├── 📁 services/         # External services
│   │   ├── 📁 utils/            # General utilities
│   │   └── 📁 validations/      # Schema validations
│   ├── 📁 models/               # Database Models
│   ├── 📁 hooks/                # Custom React Hooks
│   ├── 📁 types/                # TypeScript Type Definitions
│   └── 📁 scripts/              # Utility Scripts
├── 📁 public/                   # Static Assets
├── 📁 docs/                     # Documentation
└── 📁 config/                   # Configuration Files
```

## 🗄️ Database Models Structure

### Core Models:
- **User.ts** - User accounts and authentication
- **Tournament.ts** - Tournament management
- **Player.ts** - Player profiles and registration
- **Club.ts** - Club/team management
- **Auction.ts** - Auction system
- **AuctionLot.ts** - Individual auction items
- **Bid.ts** - Bidding system
- **Payment.ts** - Payment tracking
- **InviteToken.ts** - Invitation system

## 🔐 Authentication & Authorization

### User Roles:
- **tournament_owner** - Can create and manage tournaments
- **club_owner** - Can manage clubs and participate in auctions
- **player** - Can register for tournaments
- **admin** - Full system access

## 🎯 Core Features Implementation

### 1. Tournament Management
- Tournament creation and configuration
- Player registration system
- Team/club management
- QR code generation for access

### 2. Live Auction System
- Real-time bidding with WebSocket
- Auction lot management
- Bid history and transparency
- Payment processing

### 3. Player Management
- Registration and profile management
- Tournament sign-up
- Medical information handling
- Emergency contact management

### 4. Payment System
- Stripe integration
- Tournament registration fees
- Auction payment processing
- Refund handling

## 🚀 API Structure

### Authentication Routes:
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Tournament Routes:
- `GET /api/tournaments` - List tournaments
- `POST /api/tournaments` - Create tournament
- `GET /api/tournaments/[id]` - Get tournament details
- `PUT /api/tournaments/[id]` - Update tournament
- `DELETE /api/tournaments/[id]` - Delete tournament

### Player Routes:
- `GET /api/players` - List players
- `POST /api/players` - Register player
- `GET /api/players/[id]` - Get player details
- `PUT /api/players/[id]` - Update player
- `POST /api/players/[id]/register-tournament` - Register for tournament

### Auction Routes:
- `GET /api/auctions` - List auctions
- `POST /api/auctions` - Create auction
- `GET /api/auctions/[id]` - Get auction details
- `POST /api/auctions/[id]/bids` - Place bid
- `GET /api/auctions/[id]/status` - Get auction status

### Payment Routes:
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/confirm` - Confirm payment
- `GET /api/payments/history` - Payment history

## 🎨 UI Component Structure

### Base Components:
- **Button** - Reusable button component
- **Input** - Form input component
- **Modal** - Modal dialog component
- **Card** - Content card component
- **Badge** - Status badge component

### Form Components:
- **LoginForm** - User login form
- **RegistrationForm** - User registration form
- **TournamentForm** - Tournament creation form
- **PlayerForm** - Player registration form
- **BidForm** - Auction bidding form

### Layout Components:
- **Header** - Application header
- **Sidebar** - Navigation sidebar
- **Footer** - Application footer
- **Layout** - Main layout wrapper

### Dashboard Components:
- **TournamentCard** - Tournament display card
- **PlayerCard** - Player profile card
- **AuctionCard** - Auction display card
- **StatsCard** - Statistics display

## 🔧 Configuration Structure

### Environment Variables:
```bash
# Database
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database

# Authentication
NEXTAUTH_SECRET=your-secret-key
NEXTAUTH_URL=http://localhost:3000

# Email
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-app-password

# Payments
STRIPE_SECRET_KEY=sk_test_...
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...

# App Configuration
NODE_ENV=development
QR_BASE_URL=http://localhost:3000
```

## 📱 Page Structure

### Public Pages:
- `/` - Landing page
- `/login` - Login page
- `/register` - Registration page
- `/tournaments` - Tournament listing
- `/tournaments/[id]` - Tournament details

### Protected Pages:
- `/dashboard` - User dashboard
- `/tournaments/create` - Create tournament
- `/tournaments/[id]/manage` - Manage tournament
- `/auctions` - Auction listing
- `/auctions/[id]` - Live auction
- `/profile` - User profile
- `/admin` - Admin panel

## 🎯 Key Features Implementation

### 1. Real-time Auction System
- WebSocket connection for live bidding
- Real-time updates for all participants
- Automatic auction completion
- Bid validation and processing

### 2. Tournament Management
- Complete tournament lifecycle
- Player registration workflow
- Team assignment system
- QR code generation for access

### 3. Payment Integration
- Stripe payment processing
- Secure payment handling
- Transaction tracking
- Refund management

### 4. User Management
- Role-based access control
- Profile management
- Tournament participation
- Activity tracking

## 🔒 Security Features

### Authentication:
- JWT-based authentication
- Password hashing with bcrypt
- Rate limiting for login attempts
- Session management

### Authorization:
- Role-based access control
- Route protection
- API endpoint security
- Data access controls

### Data Protection:
- Input validation and sanitization
- SQL injection prevention
- XSS protection
- CSRF protection

## 📊 Performance Optimization

### Database:
- Connection pooling
- Query optimization
- Indexing strategy
- Caching implementation

### Frontend:
- Code splitting
- Image optimization
- Lazy loading
- Bundle optimization

### API:
- Response caching
- Rate limiting
- Request validation
- Error handling

## 🧪 Testing Strategy

### Unit Tests:
- Component testing
- Utility function testing
- Model testing
- API route testing

### Integration Tests:
- Database integration
- API integration
- Payment integration
- Authentication flow

### E2E Tests:
- User workflows
- Tournament creation
- Auction participation
- Payment processing

## 🚀 Deployment Structure

### Development:
- Local MongoDB for development
- Environment-specific configurations
- Hot reloading
- Debug tools

### Production:
- MongoDB Atlas for database
- Vercel for hosting
- Environment variables
- Monitoring and logging

## 📚 Documentation Structure

### Technical Documentation:
- API documentation
- Database schema
- Component documentation
- Deployment guide

### User Documentation:
- User manual
- Feature guides
- Troubleshooting
- FAQ

---

This structure provides a solid foundation for a scalable, maintainable, and feature-rich cricket tournament management application with MongoDB Atlas integration.
