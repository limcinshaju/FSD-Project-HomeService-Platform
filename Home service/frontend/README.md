# HomeServe - Home Services Platform (Vite + React)

A comprehensive home services platform built with **Vite**, **React**, and **React Router** connecting users with professional service workers.

## ⚡ Built with Vite

This project uses **Vite** for lightning-fast development experience:
- ⚡️ Instant server start
- 🔥 Hot Module Replacement (HMR)
- 📦 Optimized builds
- 🛠️ Modern tooling

## 🚀 Features

### Admin Features
- View all bookings with status tracking (pending, in-progress, completed)
- Manage registered users and their details
- Approve or reject worker registrations
- View worker details including police verification
- Handle user complaints

### User Features
- Browse available services (Plumbing, Electrical, Carpentry, etc.)
- Book services by selecting workers
- Multiple payment options (Card, UPI, Cash)
- Track bookings and their status
- Real-time worker location tracking
- Raise and track complaints

### Worker Features
- Accept or reject work requests
- Mark jobs as completed
- Track account balance and earnings
- View transaction history
- Manage professional profile
- Police verification details display

## 📁 Project Structure

```
homeserve-vite-frontend/
├── public/
├── src/
│   ├── components/
│   │   └── Navbar.jsx
│   ├── context/
│   │   └── AuthContext.jsx
│   ├── pages/
│   │   ├── admin/
│   │   │   ├── AdminDashboard.jsx
│   │   │   ├── AdminBookings.jsx
│   │   │   ├── AdminUsers.jsx
│   │   │   ├── AdminWorkers.jsx
│   │   │   └── AdminComplaints.jsx
│   │   ├── user/
│   │   │   ├── UserDashboard.jsx
│   │   │   ├── UserServices.jsx
│   │   │   ├── UserBookings.jsx
│   │   │   ├── UserComplaints.jsx
│   │   │   └── UserTrackWorker.jsx
│   │   ├── worker/
│   │   │   ├── WorkerDashboard.jsx
│   │   │   ├── WorkerRequests.jsx
│   │   │   ├── WorkerBalance.jsx
│   │   │   └── WorkerProfile.jsx
│   │   ├── Login.jsx
│   │   ├── UserRegister.jsx
│   │   ├── WorkerRegister.jsx
│   │   └── Auth.css
│   ├── utils/
│   │   └── api.js
│   ├── App.jsx
│   ├── App.css
│   ├── main.jsx
│   └── index.css
├── .env
├── index.html
├── vite.config.js
└── package.json
```

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v14 or higher)
- npm or yarn

### Step 1: Install Dependencies

```bash
cd homeserve-vite-frontend
npm install
```

### Step 2: Environment Configuration

The `.env` file is already created with Vite environment variables:

```env
VITE_API_URL=http://localhost:5000/api
```

**Important:** Vite uses `VITE_` prefix for environment variables (not `REACT_APP_`)

### Step 3: Run the Development Server

```bash
npm run dev
```

The application will open at `http://localhost:3000`

**Note:** If you want a different port, edit `vite.config.js`:
```javascript
server: {
  port: 3000,  // Change this to your preferred port
  open: true
}
```

### Step 4: Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist/` folder.

### Step 5: Preview Production Build

```bash
npm run preview
```

## 🔑 Login Credentials (For Testing)

The frontend is currently using mock data. You can login with any credentials and select the appropriate role:

- **Admin**: Select "Admin" role in the login dropdown
- **User**: Select "User" role in the login dropdown
- **Worker**: Select "Worker" role in the login dropdown

## 📱 Available Routes

### Public Routes
- `/` - Redirects to login
- `/login` - Login page
- `/register/user` - User registration
- `/register/worker` - Worker registration

### Admin Routes
- `/admin/dashboard` - Admin dashboard with statistics
- `/admin/bookings` - View all bookings
- `/admin/users` - Manage users
- `/admin/workers` - Approve/reject workers
- `/admin/complaints` - Handle complaints

### User Routes
- `/user/dashboard` - User dashboard
- `/user/services` - Browse and book services
- `/user/bookings` - View bookings
- `/user/complaints` - Submit complaints
- `/user/track-worker/:bookingId` - Track worker location

### Worker Routes
- `/worker/dashboard` - Worker dashboard
- `/worker/requests` - Manage work requests
- `/worker/balance` - View earnings and transactions
- `/worker/profile` - Manage profile

## 🎨 Design Features

- **Modern UI**: Clean, professional design with Outfit and Syne fonts
- **Responsive**: Mobile-friendly layout
- **Color Scheme**: Teal primary color with warm orange accents
- **Interactive**: Smooth animations and transitions
- **Accessible**: Proper contrast and semantic HTML

## ⚡ Vite-Specific Features

### Environment Variables

Vite uses a different syntax for environment variables:

```javascript
// ❌ Create React App (OLD)
const apiUrl = process.env.REACT_APP_API_URL;

// ✅ Vite (NEW)
const apiUrl = import.meta.env.VITE_API_URL;
```

### Import Extensions

Vite works best with explicit `.jsx` extensions:

```javascript
// Recommended
import App from './App.jsx'
import Navbar from './components/Navbar.jsx'
```

### Fast Refresh

Vite provides instant Hot Module Replacement (HMR) - your changes appear instantly without full page reload!

## 🔌 Backend Integration

The frontend is ready for backend integration. All API calls are currently using mock data but are structured to easily connect to a real backend:

### API Structure Expected:

```javascript
// Authentication
POST /api/auth/login
POST /api/auth/register/user
POST /api/auth/register/worker

// Admin
GET /api/admin/dashboard
GET /api/admin/bookings
GET /api/admin/users
GET /api/admin/workers
PUT /api/admin/workers/:id/approve
PUT /api/admin/workers/:id/reject
GET /api/admin/complaints

// User
GET /api/user/dashboard
GET /api/user/services
GET /api/user/bookings
POST /api/user/bookings
GET /api/user/complaints
POST /api/user/complaints

// Worker
GET /api/worker/dashboard
GET /api/worker/requests
PUT /api/worker/requests/:id/accept
PUT /api/worker/requests/:id/reject
PUT /api/worker/requests/:id/complete
GET /api/worker/balance
GET /api/worker/profile
PUT /api/worker/profile
```

### Connecting to Backend:

1. Update the `VITE_API_URL` in your `.env` file
2. Replace mock data calls in each component with actual API calls
3. The `api.js` utility file is already configured with:
   - Automatic token attachment
   - Error handling
   - Unauthorized redirects

## 📦 Dependencies

```json
{
  "react": "^18.2.0",
  "react-dom": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "axios": "^1.6.2",
  "react-icons": "^4.12.0",
  "react-toastify": "^9.1.3"
}
```

## 🔧 Vite Configuration

The `vite.config.js` is configured for optimal development:

```javascript
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    open: true
  }
})
```

## 🚧 Future Enhancements

- Real-time notifications
- Chat system between users and workers
- Payment gateway integration
- Map integration for worker tracking (Google Maps/Leaflet)
- Rating and review system
- Advanced analytics dashboard

## 📝 Notes

- All forms include validation
- Toast notifications for user feedback
- Loading states for better UX
- Modal dialogs for detailed views
- File upload support for worker registration
- Responsive design for all screen sizes

## 🔄 Migrating from Create React App

If you're migrating from Create React App:

1. ✅ All `REACT_APP_*` env variables changed to `VITE_*`
2. ✅ All `process.env.*` changed to `import.meta.env.*`
3. ✅ All components use `.jsx` extension
4. ✅ Entry point changed from `index.js` to `main.jsx`
5. ✅ Vite config added (`vite.config.js`)

## 🆚 Vite vs Create React App

| Feature | Vite | Create React App |
|---------|------|------------------|
| **Dev Server Start** | Instant | 5-10 seconds |
| **HMR Speed** | Instant | 1-2 seconds |
| **Build Tool** | esbuild | Webpack |
| **Config** | vite.config.js | Hidden (ejectable) |
| **Commands** | `npm run dev` | `npm start` |
| **Port** | 3000 (configurable) | 3000 |

## 🤝 Contributing

This is a frontend-only implementation. To make it fully functional:

1. Set up a MongoDB database
2. Create a Node.js/Express backend
3. Implement the API endpoints listed above
4. Connect the frontend to the backend

## 📄 License

This project is for educational purposes.

---

## 🎉 Ready to Go!

Start the dev server and enjoy the blazing-fast development experience:

```bash
npm run dev
```

Happy coding! ⚡
