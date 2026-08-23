# StoreRate Hub - FullStack Store Rating Platform

A full-stack web application designed for store discovery, community ratings, and business analytics with strict role-based access control (RBAC). Built for the FullStack Coding Challenge.

---

## 🚀 Tech Stack

- **Backend**: Express.js (Node.js + TypeScript)
- **Database**: PostgreSQL with Prisma ORM
- **Frontend**: React.js (Vite + TypeScript)
- **Styling**: Vanilla CSS Design System with responsive glassmorphism & micro-animations
- **Authentication**: JWT (JSON Web Tokens) with `bcryptjs` password hashing
- **Icons**: Lucide React
- **Testing**: Jest + Supertest (Automated Integration Tests)

---

## 🔑 Key Features & User Roles

### 1. System Administrator
- **Analytics Dashboard**: Real-time counter metrics for:
  - Total number of registered users (broken down by Admin, Normal User, Store Owner)
  - Total number of registered stores
  - Total number of submitted ratings and overall platform average score
  - Live stream of recent customer ratings
- **Store Management**: View list of all stores (Name, Email, Address, Overall Rating, Owner Assigned), search, sort (asc/desc), and add new stores.
- **User Management**: View list of all normal users, store owners, and administrators (Name, Email, Address, Role).
  - For **Store Owners**, their store's **Average Rating** is computed and displayed directly.
  - Multi-criteria filtering by Role, Name, Email, and Address.
  - Sorting on all key fields (Name, Email, Address, Role, Store Rating).
  - Add new users (Admin, Normal User, Store Owner).

### 2. Normal User
- **Signup & Login**: Dedicated registration page with real-time feedback against challenge validation rules.
- **Store Directory**: Browse registered stores with live search by **Name** and **Address**.
- **Ratings & Reviews**:
  - Displays Store Name, Address, Overall Average Rating, and the User's Submitted Rating.
  - Submit new 1 to 5 star ratings with optional comment.
  - Modify existing submitted ratings anytime.
  - Interactive Star Rating component with hover animations and visual presets.
- **My Ratings**: Dedicated dashboard to view and manage all personal submitted ratings.
- **Password Management**: Update password securely while logged in.

### 3. Store Owner
- **Store Analytics Dashboard**:
  - Store overview banner and contact information.
  - Store Overall Average Rating with star visualizations.
  - Rating distribution breakdown (5★, 4★, 3★, 2★, 1★ breakdown bars).
- **Customer Ratings Registry**:
  - View all customers who submitted ratings for the store (Customer Name, Email, Rating Score, Date, Comments).
  - Search raters by Name, Email, or Comment.
  - Sort table by Customer Name, Email, Rating score, or Date (Ascending/Descending).
- **Password Management**: Update password securely while logged in.

---

## 📋 Strict Form Validations Enforced

All validation rules are strictly verified on **both Frontend and Backend (Zod & Middleware)**:

| Field | Validation Rule |
|---|---|
| **Name** | Min 20 characters, Max 60 characters |
| **Address** | Max 400 characters (non-empty) |
| **Password** | 8-16 characters, must include at least one uppercase letter (`A-Z`) and at least one special character (`!@#$%^&*...`) |
| **Email** | Valid RFC 5322 email format |
| **Rating** | Integer between 1 and 5 |

---

## ⚡ Quick Demo Accounts

The login page includes **1-Click Quick Fill** buttons for immediate testing:

| Role | Email | Password | Name |
|---|---|---|---|
| **System Administrator** | `admin@storehub.com` | `Admin@12345` | Administrator Master Account |
| **Store Owner** | `owner.tech@storehub.com` | `Owner@12345` | Alexander Graham Bell Tech |
| **Store Owner (Bistro)** | `owner.bistro@storehub.com` | `Owner@12345` | Chef Gordon Ramsay Bistro |
| **Normal User** | `alice.smith@example.com` | `User@12345` | Alice Jacqueline Smitherton |
| **Normal User** | `benjamin.r@example.com` | `User@12345` | Benjamin Franklin Richards |

---

## 🛠️ Installation & Setup

### Prerequisites
- Node.js (v18+)
- PostgreSQL installed and running

### 1. Clone the repository
```bash
git clone https://github.com/gitsrishti04/Rating.git
cd Rating
```

### 2. Install dependencies
```bash
# Install root, backend, and frontend dependencies
npm install
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure Environment Variables
Create a `backend/.env` file (or copy from `backend/.env.example`):
```env
PORT=5001
DATABASE_URL="postgresql://user:password@localhost:5432/rating_app_db"
JWT_SECRET="super-secure-rating-platform-jwt-secret-key-2026"
JWT_EXPIRES_IN="7d"
FRONTEND_URL="http://localhost:5173"
```

### 4. Setup Database & Seed Data
```bash
# Push Prisma schema to PostgreSQL database
npm run db:push

# Populate database with realistic demo data (Admin, Owners, Users, Stores, Ratings)
npm run db:seed
```

### 5. Run the Application
```bash
# Runs backend on port 5001 and frontend dev server on port 5173 concurrently
npm run dev
```

Open your browser at **http://localhost:5173**.

---

## 🧪 Automated Tests

Run backend unit and integration test suite:
```bash
npm test
```

---

## 📡 API Endpoints Overview

### Authentication (`/api/auth`)
- `POST /api/auth/register` - Normal user signup (strictly validated)
- `POST /api/auth/login` - Single login endpoint for all user roles
- `GET /api/auth/me` - Retrieve authenticated user session details
- `POST /api/auth/change-password` - Update current user's password

### Stores (`/api/stores`)
- `GET /api/stores` - List stores (with search by Name/Address, sorting, overall rating, and user's rating)
- `GET /api/stores/:id` - Get store details with ratings breakdown and reviews

### Ratings (`/api/ratings`)
- `POST /api/ratings/submit` - Submit (1-5★) or modify existing user rating for a store
- `GET /api/ratings/my-ratings` - Get all ratings submitted by the logged-in user

### Administrator (`/api/admin`) - *Requires ADMIN role*
- `GET /api/admin/stats` - Total Users, Stores, Submitted Ratings, role counts
- `GET /api/admin/users` - List all users (with role filtering, sorting, and store owner ratings)
- `POST /api/admin/users` - Add new Admin, Normal User, or Store Owner
- `GET /api/admin/stores` - List stores with sorting and filtering
- `POST /api/admin/stores` - Add new store to directory

### Store Owner (`/api/owner`) - *Requires STORE_OWNER role*
- `GET /api/owner/dashboard` - Store analytics, average rating, star distribution, and rater list with sorting
