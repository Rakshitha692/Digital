# Digital Queue Management System

A full-stack application that replaces physical waiting lines with a smart virtual queue system. Users can register, select services, generate digital tokens, and track their position in real-time.

## Features

- **User Authentication**: Register and login with JWT authentication
- **Service Selection**: Choose from multiple services (Banking, Hospital, Support)
- **Digital Token Generation**: Get unique token numbers (e.g., B101)
- **Real-Time Queue Tracking**: Live updates using Socket.IO
- **Admin Panel**: Manage queues and call next tokens
- **Mobile Responsive**: Works on all devices
- **FIFO Queue System**: Fair and organized service

## Tech Stack

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- Socket.IO
- JWT Authentication
- bcrypt
- dotenv

### Frontend
- React (Vite)
- Tailwind CSS
- Axios
- Socket.IO Client
- React Router

## Project Structure

```
Digital/
├── backend/
│   ├── models/
│   │   ├── User.js
│   │   ├── Service.js
│   │   └── Token.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── serviceController.js
│   │   ├── tokenController.js
│   │   └── adminController.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── services.js
│   │   ├── tokens.js
│   │   ├── queue.js
│   │   └── admin.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── errorHandler.js
│   ├── config/
│   │   ├── db.js
│   │   └── socket.js
│   ├── utils/
│   │   └── helpers.js
│   ├── server.js
│   ├── package.json
│   └── .env.example
└── frontend/
    ├── src/
    │   ├── components/
    │   │   └── Navbar.jsx
    │   ├── pages/
    │   │   ├── Home.jsx
    │   │   ├── Register.jsx
    │   │   ├── Login.jsx
    │   │   ├── Dashboard.jsx
    │   │   ├── ServiceSelection.jsx
    │   │   ├── Token.jsx
    │   │   ├── QueueTracking.jsx
    │   │   └── AdminPanel.jsx
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── services/
    │   │   └── api.js
    │   ├── App.jsx
    │   ├── main.jsx
    │   └── index.css
    ├── index.html
    ├── package.json
    ├── tailwind.config.js
    ├── postcss.config.js
    ├── vite.config.js
    ├── .env.example
    └── README.md
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MongoDB (installed and running)

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure the `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/digital-queue
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
CLIENT_URL=http://localhost:5173
```

5. Start the backend server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Configure the `.env` file:
```
VITE_API_URL=http://localhost:5000
```

5. Start the frontend development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:5173`

## Initial Setup

1. **Register as Admin**: Create an account with any email/password
2. **Make User Admin**: In MongoDB, update the user's role to 'admin':
```javascript
db.users.updateOne({email: "your-email@example.com"}, {$set: {role: "admin"}})
```
3. **Initialize Services**: Login as admin and click "Initialize Services" in the Admin Panel to create the default services (Banking, Hospital, Support)

## How It Works

1. **Register**: User creates an account
2. **Select Service**: Choose from Banking, Hospital, or Support
3. **Get Token**: System generates a unique token (e.g., B101)
4. **Track & Wait**: User sees real-time updates of their position, people ahead, and estimated wait time

## API Endpoints

### Authentication
- POST `/api/auth/register` - Register new user
- POST `/api/auth/login` - Login user
- GET `/api/auth/me` - Get current user (protected)

### Services
- GET `/api/services` - Get all services
- GET `/api/services/:id` - Get single service
- POST `/api/services` - Create service (admin)
- POST `/api/services/initialize` - Initialize default services (admin)

### Tokens
- POST `/api/token/generate` - Generate token (protected)
- GET `/api/token/my` - Get user's tokens (protected)
- GET `/api/token/position/:id` - Get token position (protected)
- GET `/api/token/:id` - Get token by ID (protected)

### Queue
- GET `/api/queue/:serviceId` - Get queue for service (admin)

### Admin
- POST `/api/admin/next/:serviceId` - Call next token (admin)
- POST `/api/admin/complete/:tokenId` - Complete token (admin)
- GET `/api/admin/queues/all` - Get all queues (admin)

## Real-Time Events (Socket.IO)

- `queueUpdated` - Emitted when queue is updated
- `tokenCalled` - Emitted when a token is called

## Security

- JWT authentication for protected routes
- Password hashing with bcrypt
- Admin-only access for queue management
- CORS configuration

## License

ISC