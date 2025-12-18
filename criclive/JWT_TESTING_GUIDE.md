# 🔐 JWT Authentication Testing Guide

## 📋 Overview

This guide provides complete instructions for testing JWT authentication in the CricLive application with MongoDB Atlas integration.

## 🚀 Quick Start

### 1. **Setup Environment Variables**

Create `.env.local` file:

```bash
# Database - MongoDB Atlas
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-url>/<database-name>?retryWrites=true&w=majority

# JWT Configuration
NEXTAUTH_SECRET=your-super-secret-jwt-key-change-this-in-production-minimum-32-chars
JWT_EXPIRES_IN=24h

# App Configuration
NEXTAUTH_URL=http://localhost:3000
NODE_ENV=development
```

### 2. **Seed Test Users**

```bash
npm run seed-users
```

### 3. **Start Development Server**

```bash
npm run dev
```

## 👥 Test User Credentials

### **Tournament Owner** (Full Access)
```
Email: tournament@criclive.com
Password: password123
Role: tournament_owner
Permissions: Create/manage tournaments, view all data
```

### **Club Owner** (Club Management)
```
Email: club@criclive.com
Password: password123
Role: club_owner
Permissions: Manage clubs and teams, view tournaments
```

### **Viewer** (Read-Only Access)
```
Email: viewer@criclive.com
Password: password123
Role: viewer
Permissions: View tournaments and matches only
```

### **Admin User** (Full Access)
```
Email: admin@criclive.com
Password: password123
Role: tournament_owner
Permissions: Full system access
```

## 🔗 API Endpoints

### **Authentication Endpoints**

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/jwt/register` | Register new user | No |
| POST | `/api/auth/jwt/login` | Login with credentials | No |
| GET | `/api/auth/jwt/me` | Get current user info | Yes |
| GET | `/api/auth/jwt/admin` | Admin-only access | Yes (Admin roles) |
| POST | `/api/auth/jwt/logout` | Logout current session | Yes |
| POST | `/api/auth/jwt/logout-all` | Logout all sessions | Yes |

## 📱 Postman Testing

### **1. Import Collection**

1. Open Postman
2. Click "Import"
3. Select `CricLive_API_Postman_Collection.json`
4. Create environment with variables:
   - `base_url`: `http://localhost:3000`
   - `jwt_token`: (will be set automatically)
   - `user_id`: (will be set automatically)

### **2. Testing Workflow**

#### **Step 1: Register New User**
```json
POST {{base_url}}/api/auth/jwt/register
Content-Type: application/json

{
  "name": "Test User",
  "email": "test@example.com",
  "password": "password123",
  "role": "tournament_owner"
}
```

#### **Step 2: Login with Existing User**
```json
POST {{base_url}}/api/auth/jwt/login
Content-Type: application/json

{
  "email": "tournament@criclive.com",
  "password": "password123"
}
```

#### **Step 3: Test Protected Routes**
```json
GET {{base_url}}/api/auth/jwt/me
Authorization: Bearer {{jwt_token}}
```

#### **Step 4: Test Role-Based Access**
```json
GET {{base_url}}/api/auth/jwt/admin
Authorization: Bearer {{jwt_token}}
```

#### **Step 5: Test Logout**
```json
POST {{base_url}}/api/auth/jwt/logout
Authorization: Bearer {{jwt_token}}
```

#### **Step 6: Test Revoked Token**
```json
GET {{base_url}}/api/auth/jwt/me
Authorization: Bearer {{jwt_token}}
```

## 🧪 Testing Scenarios

### **Scenario 1: Tournament Owner Flow**

1. **Login as Tournament Owner**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "tournament@criclive.com",
       "password": "password123"
     }'
   ```

2. **Get User Info**
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/me \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

3. **Access Admin Route**
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/admin \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

### **Scenario 2: Club Owner Flow**

1. **Login as Club Owner**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "club@criclive.com",
       "password": "password123"
     }'
   ```

2. **Test Admin Access** (Should succeed)
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/admin \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

### **Scenario 3: Viewer Flow**

1. **Login as Viewer**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "viewer@criclive.com",
       "password": "password123"
     }'
   ```

2. **Test Admin Access** (Should fail with 401)
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/admin \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

### **Scenario 4: Logout Testing**

1. **Logout Current Session**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/logout \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

2. **Logout All Sessions**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/logout-all \
     -H "Authorization: Bearer YOUR_JWT_TOKEN"
   ```

3. **Test Revoked Token**
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/me \
     -H "Authorization: Bearer YOUR_REVOKED_TOKEN"
   ```

### **Scenario 5: Error Testing**

1. **Invalid Credentials**
   ```bash
   curl -X POST http://localhost:3000/api/auth/jwt/login \
     -H "Content-Type: application/json" \
     -d '{
       "email": "invalid@example.com",
       "password": "wrongpassword"
     }'
   ```

2. **No Token**
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/me
   ```

3. **Invalid Token**
   ```bash
   curl -X GET http://localhost:3000/api/auth/jwt/me \
     -H "Authorization: Bearer invalid.token.here"
   ```

## 🔍 Expected Responses

### **Successful Login Response**
```json
{
  "success": true,
  "user": {
    "_id": "user_id_here",
    "name": "Tournament Owner",
    "email": "tournament@criclive.com",
    "role": "tournament_owner",
    "isActive": true,
    "createdAt": "2024-01-01T00:00:00.000Z",
    "updatedAt": "2024-01-01T00:00:00.000Z"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "message": "Login successful"
}
```

### **User Info Response**
```json
{
  "success": true,
  "user": {
    "_id": "user_id_here",
    "name": "Tournament Owner",
    "email": "tournament@criclive.com",
    "role": "tournament_owner",
    "clubs": [],
    "tournaments": [],
    "isActive": true
  },
  "message": "User data retrieved successfully"
}
```

### **Admin Access Response**
```json
{
  "success": true,
  "message": "Welcome Tournament Owner! You have admin access.",
  "user": {
    "id": "user_id_here",
    "name": "Tournament Owner",
    "email": "tournament@criclive.com",
    "role": "tournament_owner"
  },
  "permissions": {
    "canCreateTournaments": true,
    "canManageClubs": false,
    "canViewAll": true
  }
}
```

### **Logout Response**
```json
{
  "success": true,
  "message": "Logout successful",
  "user": {
    "id": "user_id_here",
    "name": "Tournament Owner",
    "email": "tournament@criclive.com"
  }
}
```

### **Error Response**
```json
{
  "error": "Invalid credentials"
}
```

### **Token Revoked Response**
```json
{
  "error": "Token has been revoked"
}
```

## 🛠️ Troubleshooting

### **Common Issues**

1. **"No token provided"**
   - Ensure Authorization header is set: `Bearer YOUR_TOKEN`

2. **"Invalid token"**
   - Token may be expired or malformed
   - Re-login to get a new token

3. **"Insufficient permissions"**
   - User role doesn't have required permissions
   - Use a user with appropriate role

4. **"Token has been revoked"**
   - Token was logged out and added to blacklist
   - Re-login to get a new token

5. **Database connection issues**
   - Check MongoDB Atlas connection string
   - Verify network access and credentials

### **Debug Commands**

```bash
# Test MongoDB connection
npm run test-atlas

# Check server logs
npm run dev

# Verify environment variables
echo $MONGODB_URI
echo $NEXTAUTH_SECRET
```

## 📊 Role Permissions Matrix

| Role | Create Tournaments | Manage Clubs | View All | Admin Access |
|------|-------------------|--------------|----------|--------------|
| tournament_owner | ✅ | ❌ | ✅ | ✅ |
| club_owner | ❌ | ✅ | ✅ | ✅ |
| viewer | ❌ | ❌ | ✅ | ❌ |

## 🔐 Security Features

- **JWT Token Expiration**: 24 hours
- **Password Hashing**: bcrypt with salt rounds 12
- **Rate Limiting**: 5 attempts per 15 minutes
- **Role-Based Access Control**: Granular permissions
- **Input Validation**: Zod schema validation
- **Error Handling**: Secure error messages
- **Token Blacklisting**: Secure logout with token revocation
- **Session Management**: Track login/logout times

## 🚀 Next Steps

1. **Test all user roles** with the provided credentials
2. **Verify JWT token expiration** by waiting 24 hours
3. **Test rate limiting** by making multiple failed login attempts
4. **Implement additional API endpoints** using the JWT middleware
5. **Add refresh token functionality** for better security

## 📞 Support

If you encounter issues:

1. Check the server logs for detailed error messages
2. Verify your MongoDB Atlas connection
3. Ensure all environment variables are set correctly
4. Test with the provided example credentials first

---

**Happy Testing! 🎉**
