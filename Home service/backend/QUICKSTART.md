# 🚀 Quick Start Guide - HomeServe Backend

## Installation in 5 Steps

### 1️⃣ Install Dependencies
```bash
cd homeserve-backend
npm install
```

### 2️⃣ Install MongoDB

**Windows:**
- Download from: https://www.mongodb.com/try/download/community
- Install and start MongoDB service

**Mac:**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Linux:**
```bash
sudo apt-get install mongodb
sudo systemctl start mongodb
```

**OR use MongoDB Atlas (Cloud - Free):**
- Create account at: https://www.mongodb.com/cloud/atlas
- Get connection string
- Update MONGODB_URI in .env

### 3️⃣ Configure .env File

The `.env` file is already created. Update if needed:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/homeserve
JWT_SECRET=your_super_secret_key_change_this
JWT_EXPIRE=30d
FRONTEND_URL=http://localhost:3000
```

**IMPORTANT:** Change `JWT_SECRET` to a random secure string!

### 4️⃣ Create Admin Account
```bash
node seed.js
```

This creates:
- **Email:** admin@homeserve.com
- **Password:** admin123

### 5️⃣ Start the Server

**Development mode (auto-restart):**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

Server runs at: **http://localhost:5000**

---

## ✅ Testing the API

### Test 1: Check Server
Open browser: http://localhost:5000

Should see welcome message.

### Test 2: Login as Admin

**Using cURL:**
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@homeserve.com",
    "password": "admin123",
    "role": "admin"
  }'
```

**Using Postman:**
- Method: POST
- URL: http://localhost:5000/api/auth/login
- Body (JSON):
```json
{
  "email": "admin@homeserve.com",
  "password": "admin123",
  "role": "admin"
}
```

You should receive a token!

---

## 🔗 Connect to Frontend

In your **frontend** `.env` file:
```env
REACT_APP_API_URL=http://localhost:5000/api
```

Restart frontend after changing .env.

---

## 📱 Full Workflow

1. **Start MongoDB** (if using local)
2. **Start Backend:** `npm run dev` (in backend folder)
3. **Start Frontend:** `npm start` (in frontend folder)
4. **Open:** http://localhost:3000
5. **Login as Admin:** admin@homeserve.com / admin123

---

## 🆘 Common Issues

**MongoDB connection failed?**
- Check if MongoDB is running
- Verify connection string in .env

**Port already in use?**
- Change PORT in .env file
- Or stop other services using port 5000

**CORS error from frontend?**
- Update FRONTEND_URL in backend .env
- Restart backend server

**JWT error?**
- Make sure JWT_SECRET is set in .env

---

## 📚 Next Steps

- Read `README.md` for detailed documentation
- Check API endpoints in README
- Test all features with Postman
- Change default admin password
- Add more workers and users for testing

---

## 🎉 You're Ready!

The backend is now running and connected to your frontend!
