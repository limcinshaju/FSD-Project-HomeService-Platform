# HomeServe Backend API

Complete Node.js/Express backend for the HomeServe platform with MongoDB database.

## 🚀 Features

- **Authentication**: JWT-based authentication for Users, Workers, and Admins
- **User Management**: User registration and profile management
- **Worker Management**: Worker registration with police verification, approval system
- **Booking System**: Create, manage, and track service bookings
- **Complaint System**: Submit and resolve customer complaints
- **File Upload**: Multer for handling police verification documents
- **Role-Based Access**: Separate routes for Admin, User, and Worker roles

## 📁 Project Structure

```
homeserve-backend/
├── config/
│   └── db.js                    # MongoDB connection
├── controllers/
│   ├── authController.js        # Authentication logic
│   ├── adminController.js       # Admin operations
│   ├── userController.js        # User operations
│   └── workerController.js      # Worker operations
├── middleware/
│   ├── auth.js                  # JWT authentication & authorization
│   └── upload.js                # File upload configuration
├── models/
│   ├── Admin.js                 # Admin schema
│   ├── User.js                  # User schema
│   ├── Worker.js                # Worker schema
│   ├── Booking.js               # Booking schema
│   └── Complaint.js             # Complaint schema
├── routes/
│   ├── authRoutes.js            # Authentication routes
│   ├── adminRoutes.js           # Admin routes
│   ├── userRoutes.js            # User routes
│   └── workerRoutes.js          # Worker routes
├── uploads/                     # Uploaded files directory
├── .env                         # Environment variables
├── server.js                    # Main server file
└── package.json                 # Dependencies
```

## 🛠️ Installation

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Step 1: Install Dependencies

```bash
cd homeserve-backend
npm install
```

### Step 2: Configure Environment Variables

Edit the `.env` file with your settings:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
# For local MongoDB:
MONGODB_URI=mongodb://localhost:27017/homeserve

# For MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/homeserve

# JWT Secret (IMPORTANT: Change this to a secure random string)
JWT_SECRET=your_super_secret_jwt_key_change_this

# JWT Expiration
JWT_EXPIRE=30d

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### Step 3: Install MongoDB

**Option A - Local MongoDB:**

**Windows:**
1. Download from https://www.mongodb.com/try/download/community
2. Install and run MongoDB service
3. MongoDB will run on `mongodb://localhost:27017`

**Mac (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux (Ubuntu):**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**Option B - MongoDB Atlas (Cloud):**
1. Create free account at https://www.mongodb.com/cloud/atlas
2. Create a cluster
3. Get connection string
4. Update `MONGODB_URI` in `.env` file

### Step 4: Run the Server

**Development mode (with auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server will start at `http://localhost:5000`

## 🔑 Creating Admin Account

The backend doesn't auto-create an admin. You need to create one manually:

### Option 1: Using MongoDB Compass or Shell

```javascript
// Connect to your database and run:
db.admins.insertOne({
  name: "Admin",
  email: "admin@homeserve.com",
  password: "$2a$10$YourHashedPasswordHere", // Use bcrypt to hash
  role: "admin",
  createdAt: new Date()
})
```

### Option 2: Create a Seed Script

Create `seed.js` in the backend root:

```javascript
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
const Admin = require('./models/Admin');

dotenv.config();

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Check if admin exists
    const adminExists = await Admin.findOne({ email: 'admin@homeserve.com' });
    
    if (adminExists) {
      console.log('Admin already exists');
      process.exit();
    }
    
    // Create admin
    const admin = await Admin.create({
      name: 'Admin',
      email: 'admin@homeserve.com',
      password: 'admin123' // This will be hashed automatically
    });
    
    console.log('Admin created successfully');
    console.log('Email: admin@homeserve.com');
    console.log('Password: admin123');
    process.exit();
  } catch (error) {
    console.error(error);
    process.exit(1);
  }
};

createAdmin();
```

Run it:
```bash
node seed.js
```

## 📡 API Endpoints

### Authentication Routes (`/api/auth`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | `/login` | Login user/worker/admin | Public |
| POST | `/register/user` | Register new user | Public |
| POST | `/register/worker` | Register new worker | Public |

### Admin Routes (`/api/admin`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard` | Get dashboard statistics | Admin |
| GET | `/bookings` | Get all bookings | Admin |
| GET | `/users` | Get all users | Admin |
| GET | `/workers` | Get all workers | Admin |
| PUT | `/workers/:id/approve` | Approve worker | Admin |
| PUT | `/workers/:id/reject` | Reject worker | Admin |
| GET | `/complaints` | Get all complaints | Admin |
| PUT | `/complaints/:id/resolve` | Resolve complaint | Admin |

### User Routes (`/api/user`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard` | Get user dashboard | User |
| GET | `/services` | Get all services | User |
| GET | `/services/:type/workers` | Get workers by service | User |
| POST | `/bookings` | Create booking | User |
| GET | `/bookings` | Get user bookings | User |
| GET | `/bookings/:id` | Get single booking | User |
| POST | `/complaints` | Submit complaint | User |
| GET | `/complaints` | Get user complaints | User |

### Worker Routes (`/api/worker`)

| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | `/dashboard` | Get worker dashboard | Worker |
| GET | `/requests` | Get all work requests | Worker |
| PUT | `/requests/:id/accept` | Accept work request | Worker |
| PUT | `/requests/:id/reject` | Reject work request | Worker |
| PUT | `/requests/:id/complete` | Mark job complete | Worker |
| GET | `/balance` | Get earnings/balance | Worker |
| GET | `/profile` | Get worker profile | Worker |
| PUT | `/profile` | Update worker profile | Worker |

## 🔐 Authentication

All protected routes require a Bearer token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

**Login Example:**

```javascript
// Request
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "role": "user"  // or "worker" or "admin"
}

// Response
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "507f1f77bcf86cd799439011",
    "name": "John Doe",
    "email": "user@example.com",
    "role": "user"
  }
}
```

## 📤 File Upload

Worker registration requires police verification document upload:

```javascript
// Using FormData
const formData = new FormData();
formData.append('name', 'John Worker');
formData.append('email', 'worker@example.com');
formData.append('password', 'password123');
formData.append('phone', '+91 9876543210');
formData.append('address', '123 Street');
formData.append('serviceType', 'plumbing');
formData.append('experience', '5');
formData.append('policeVerification', fileInput.files[0]);

fetch('http://localhost:5000/api/auth/register/worker', {
  method: 'POST',
  body: formData
});
```

## 🗄️ Database Models

### User
- name, email, password, phone, address
- role (user/admin)
- timestamps

### Worker
- name, email, password, phone, address
- serviceType, experience
- policeVerification (file path)
- status (pending/approved/rejected)
- stats (totalJobs, completedJobs, rating, totalEarnings)
- timestamps

### Booking
- userId (ref: User)
- workerId (ref: Worker)
- service, date, time, address, description
- amount, paymentMethod
- status (pending/in-progress/completed/cancelled)
- completedAt, timestamps

### Complaint
- userId (ref: User)
- bookingId (ref: Booking)
- workerId (ref: Worker)
- subject, description
- status (pending/resolved)
- response, resolvedAt, timestamps

## 🧪 Testing API

### Using Postman

1. Import endpoints or create new requests
2. Set base URL: `http://localhost:5000`
3. For protected routes, add token to headers:
   - Key: `Authorization`
   - Value: `Bearer <your_token>`

### Using cURL

```bash
# Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@homeserve.com",
    "password": "admin123",
    "role": "admin"
  }'

# Get dashboard (with token)
curl -X GET http://localhost:5000/api/admin/dashboard \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🔄 Connecting Frontend

In your frontend `.env` file:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

The frontend `api.js` utility is already configured to work with this backend.

## 📦 Dependencies

```json
{
  "express": "Server framework",
  "mongoose": "MongoDB ODM",
  "bcryptjs": "Password hashing",
  "jsonwebtoken": "JWT authentication",
  "dotenv": "Environment variables",
  "cors": "Cross-origin requests",
  "multer": "File upload handling",
  "express-validator": "Input validation",
  "nodemon": "Auto-restart in development"
}
```

## 🚨 Common Issues & Solutions

### Issue: MongoDB connection error
**Solution:** 
- Check if MongoDB is running: `mongod --version`
- Verify connection string in `.env`
- For Atlas, check network access and whitelist your IP

### Issue: JWT token invalid
**Solution:** 
- Ensure `JWT_SECRET` is set in `.env`
- Check token format: `Bearer <token>`
- Token might be expired (30 days default)

### Issue: File upload not working
**Solution:** 
- Ensure `uploads/` directory exists
- Check file size (max 5MB)
- Verify file type (PDF, JPG, PNG only)

### Issue: CORS error from frontend
**Solution:** 
- Update `FRONTEND_URL` in `.env`
- Restart backend server after changing `.env`

## 🔒 Security Notes

**For Production:**

1. **Change JWT_SECRET** to a strong random string
2. **Use HTTPS** for all requests
3. **Enable MongoDB authentication**
4. **Set strong password policies**
5. **Add rate limiting** (use `express-rate-limit`)
6. **Validate all inputs** (use `express-validator`)
7. **Add helmet.js** for security headers
8. **Set NODE_ENV** to `production`

## 📝 License

This project is for educational purposes.
