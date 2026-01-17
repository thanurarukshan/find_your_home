# Find Your Home - Real Estate Bidding Platform

A full-stack real estate application that allows users to list properties, place bids, and manage transactions with a real-time notification system.

## Features

### User Management
- User registration and authentication (JWT-based)
- Profile management (edit username, change password)
- Account deletion with password confirmation
- Unified user roles - all users can list properties and place bids

### Property Management
- List properties for sale or rent
- Search and filter properties by location, price range, and listing type
- View detailed property information
- Property owners can manage their listings
- Image URL support for property photos

### Bidding System
- Place bids on properties
- Real-time bid notifications for property owners
- Accept/reject bids from dashboard
- Bid status tracking (pending/accepted/rejected)
- Notifications when bids are accepted or rejected

### Notification System
- Notification bell in header with unread count badge
- Dropdown showing recent notifications
- Auto-refresh every 30 seconds
- Mark notifications as read
- Notifications for:
  - New bids on your properties
  - Bid acceptance/rejection

## Tech Stack

### Frontend
- **Framework**: Next.js 14 (React 19)
- **Styling**: Tailwind CSS
- **HTTP Client**: Axios
- **Icons**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Sequelize
- **Database**: MySQL
- **Authentication**: JWT (JSON Web Tokens)
- **Password Hashing**: bcryptjs

## Project Structure

```
softwareTestingAndQA/
├── db/                        # Database files
│   ├── dbsetup.txt           # Database setup instructions
│   └── findyourhome_dump.sql # MySQL database dump
│
├── backend/                    # Express backend
│   ├── src/
│   │   ├── config/            # Database configuration
│   │   ├── controllers/       # Route controllers
│   │   │   ├── authController.ts
│   │   │   ├── propertyController.ts
│   │   │   ├── bidController.ts
│   │   │   └── notificationController.ts
│   │   ├── middleware/        # Authentication middleware
│   │   ├── models/            # Sequelize models
│   │   │   ├── User.ts
│   │   │   ├── Property.ts
│   │   │   ├── Bid.ts
│   │   │   ├── Notification.ts
│   │   │   └── index.ts
│   │   ├── routes/            # API routes
│   │   └── app.ts             # Express app entry point
│   ├── dist/                  # Compiled JavaScript
│   ├── package.json
│   └── tsconfig.json
│
├── find_your_home/            # Next.js frontend
│   ├── app/                   # App router pages
│   │   ├── page.tsx          # Home page
│   │   ├── login/            # Login page
│   │   ├── register/         # Registration page
│   │   ├── dashboard/        # User dashboard
│   │   ├── properties/       # Property pages
│   │   ├── add-property/     # Add property form
│   │   ├── profile/          # User profile
│   │   └── change-password/  # Change password
│   ├── components/           # Reusable components
│   │   ├── Navbar.tsx
│   │   └── PropertyCard.tsx
│   ├── lib/                  # Utilities
│   │   └── api.ts           # Axios instance
│   ├── public/              # Static assets
│   ├── package.json
│   └── tailwind.config.ts
│
└── README.md                # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v18 or higher)
- MySQL (v8.0 or higher)
- npm or yarn

### Database Setup

1. Navigate to the `db` folder which contains:
   - `dbsetup.txt` - Complete setup instructions and credentials
   - `findyourhome_dump.sql` - Database dump for restoration

2. Follow the instructions in `db/dbsetup.txt` to:
   - Create the MySQL database
   - Create the database user
   - Grant necessary permissions
   - Restore the database from the dump

**Quick Setup:**
```bash
# Create database and user (run as MySQL root)
mysql -u root -p <<EOF
CREATE DATABASE IF NOT EXISTS findyourhome;
CREATE USER IF NOT EXISTS 'findyourhome'@'localhost' IDENTIFIED BY 'StrongPassword123!';
GRANT ALL PRIVILEGES ON findyourhome.* TO 'findyourhome'@'localhost';
FLUSH PRIVILEGES;
EXIT;
EOF

# Restore database from dump
cd db
mysql -u findyourhome -p'StrongPassword123!' findyourhome < findyourhome_dump.sql
```

For detailed instructions and troubleshooting, see `db/dbsetup.txt`.

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file (optional, for custom JWT secret):
```env
JWT_SECRET=your_secret_key_here
PORT=5000
```

4. Build the TypeScript code:
```bash
npm run build
```

5. Start the development server:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd find_your_home
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

The frontend will run on `http://localhost:3001`

## Running the Application

### Method 1: Traditional Setup (Development)

1. Start the backend server (in `/backend`):
```bash
npm run dev
```

2. Start the frontend server (in `/find_your_home`):
```bash
npm run dev
```

3. Open your browser and navigate to `http://localhost:3001`

### Method 2: Docker Deployment (Recommended for Production)

#### Prerequisites
- Docker installed ([Download Docker](https://www.docker.com/get-started))
- Docker Compose installed (included with Docker Desktop)

#### Quick Start
From the project root directory:

```bash
# Build and start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop all services
docker-compose down

# Stop and remove all data including database
docker-compose down -v
```

The application will be available at:
- **Frontend**: `http://localhost:3001`
- **Backend API**: `http://localhost:5000`
- **MySQL Database**: `localhost:3307` (to avoid conflict with local MySQL)

#### Docker Services
The docker-compose setup includes:
- **database**: MySQL 8.0 with automatic schema initialization
- **backend**: Node.js/Express API server
- **frontend**: Next.js application

#### Container Management
```bash
# Rebuild containers after code changes
docker-compose up -d --build

# View running containers
docker-compose ps

# Access backend logs
docker-compose logs backend

# Access frontend logs
docker-compose logs frontend

# Access database logs
docker-compose logs database

# Execute commands in backend container
docker-compose exec backend sh

# Access MySQL CLI
docker-compose exec database mysql -u findyourhome -p
# Password: StrongPassword123!
```

#### Troubleshooting Docker Deployment

**Port conflicts:**
- If port 3001, 5000, or 3307 are in use, stop the conflicting services or modify the ports in `docker-compose.yml`

**Database initialization:**
- The database is automatically initialized with the dump file on first run
- If you need to reset the database: `docker-compose down -v` then `docker-compose up -d`

**Rebuild after changes:**
- Backend code changes: `docker-compose up -d --build backend`
- Frontend code changes: `docker-compose up -d --build frontend`
- Full rebuild: `docker-compose up -d --build`

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)
- `PUT /api/auth/password` - Change password (protected)
- `DELETE /api/auth/profile` - Delete account (protected)

### Properties
- `GET /api/properties` - Get all properties (with filters)
- `GET /api/properties/:id` - Get property by ID
- `POST /api/properties` - Create new property (protected)
- `PUT /api/properties/:id` - Update property (protected)
- `DELETE /api/properties/:id` - Delete property (protected)

### Bids
- `POST /api/bids` - Place a bid (protected)
- `GET /api/bids/property/:propertyId` - Get bids for a property
- `GET /api/bids/my-bids` - Get user's bids (protected)
- `PUT /api/bids/:id/accept` - Accept a bid (protected)
- `PUT /api/bids/:id/reject` - Reject a bid (protected)

### Notifications
- `GET /api/notifications` - Get user notifications (protected)
- `GET /api/notifications/unread-count` - Get unread count (protected)
- `PUT /api/notifications/:id/read` - Mark notification as read (protected)
- `PUT /api/notifications/read-all` - Mark all as read (protected)

## Database Schema

### Users
- id, username, email, password (hashed), role, createdAt, updatedAt

### Properties
- id, title, description, price, location, listingType, imageUrl, ownerId, createdAt, updatedAt

### Bids
- id, amount, status, bidderId, propertyId, createdAt, updatedAt

### Notifications
- id, userId, type, message, relatedId, isRead, createdAt, updatedAt

## Features in Detail

### Dashboard
- **My Properties Tab**: View all your listed properties with bids received
- **My Bids Tab**: Track all bids you've placed and their status
- Accept or reject bids directly from the dashboard

### Notifications
- Receive notifications when someone bids on your property
- Get notified when your bids are accepted or rejected
- Notification badge shows unread count
- Click notifications to mark as read

### Search & Filter
- Filter by location
- Filter by price range (min/max)
- Filter by listing type (sale/rent)
- Search by property title

## Development

### Backend Development
```bash
cd backend
npm run dev  # Runs with nodemon and ts-node
```

### Frontend Development
```bash
cd find_your_home
npm run dev  # Runs Next.js dev server
```

### Building for Production

#### Backend
```bash
cd backend
npm run build  # Compiles TypeScript to JavaScript
node dist/app.js  # Run production server
```

#### Frontend
```bash
cd find_your_home
npm run build  # Creates production build
npm start  # Runs production server
```

## Troubleshooting

### Database Connection Issues
- Verify MySQL is running
- Check credentials in `dbaccess.txt`
- Ensure database `findyourhome` exists

### Port Conflicts
- Backend default port: 5000
- Frontend default port: 3001
- Change ports in respective `.env` files if needed

### Authentication Issues
- Clear browser localStorage
- Check JWT_SECRET is set (defaults to 'secret')
- Verify token is being sent in Authorization header

## License

This project is for educational purposes.

## Contributors

Developed as part of Software Testing and QA coursework.
