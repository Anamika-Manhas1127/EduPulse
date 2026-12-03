# EduPulse — Student Management System (MERN Stack)

A full-stack, SaaS-grade **Student Management System** built with **MongoDB, Express.js, React.js, and Node.js**, featuring JWT authentication, dynamic analytics dashboards with Recharts, real-time student search and filtering, complete CRUD operations, and an automatic **Local Demo Mode** fallback when MongoDB is not configured.

---

## Key Features

- **Authentication & Authorization**
  - Registration & Login pages with field validation, password visibility toggle, and bcrypt password hashing.
  - Duplicate email prevention (`409 Conflict`).
  - JWT-based stateless authentication protecting all student, dashboard, and profile routes.
  - Account Settings page for updating administrator profile details and changing passwords.

- **Dynamic SaaS Dashboard**
  - Live KPI cards: **Total Students**, **Active Departments**, **First-Year Students**, and **Second-Year Students**.
  - **Department-wise Student Distribution** bar chart (Recharts).
  - **Year-wise Student Distribution** donut chart with percentage breakdown (Recharts).
  - **Recently Added Students** quick-access table.
  - Automatic recalculation whenever students are added, edited, or deleted.

- **Complete Student Management**
  - **Add Student**: Validated registration form with live ID Card preview and unique register number enforcement.
  - **View All Students**: Responsive directory with department badges, year badges, pagination, and CSV export.
  - **Real-Time Search & Filters**: Filter instantaneously by student name, email, register number, department, and year of study.
  - **Student Profile Page**: Dedicated profile view displaying complete academic and contact details.
  - **Update & Delete**: Pre-filled edit form and confirmation modal before deletion.

- **Dual Database Architecture (Zero-Crash Guarantee)**
  - **Mode 1 — MongoDB Atlas (Mongoose)**: Automatically connects when `MONGODB_URI` is configured.
  - **Mode 2 — Local Demo Mode (Persistent JSON)**: Automatically activates if `MONGODB_URI` is empty or unavailable, persisting all users and students to `backend/data/db.json` across restarts and visibly indicating Demo Mode in the UI.

- **Sample Dataset**
  - Automatically seeds **12 realistic engineering student records** across 6 departments and 4 academic years on first run without creating duplicates on subsequent restarts.

---

## Technology Stack

- **Frontend**: React 18, Vite, React Router DOM, Axios, Recharts, Lucide React, HTML5, CSS3
- **Backend**: Node.js, Express.js, Mongoose, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`
- **Database**: MongoDB Atlas (with automatic Local JSON fallback)
- **Deployment Ready**: Vercel (`frontend/vercel.json`) & Render (`render.yaml`)

---

## Demo Login Credentials

Use the pre-seeded administrator account on the Login page (or click **Auto-fill** on `/login`), or register your own new account on `/register`:

- **Email**: `admin@edupulse.edu`
- **Password**: `Admin@123`

---

## Project Folder Structure

```text
student-management/
├── backend/
│   ├── config/
│   │   └── db.js                   # MongoDB connection & Local Demo Mode fallback logic
│   ├── controllers/
│   │   ├── authController.js       # Register, login, profile & password update
│   │   ├── dashboardController.js  # Dynamic dashboard analytics aggregation
│   │   └── studentController.js    # Student CRUD & validation
│   ├── data/
│   │   └── db.json                 # Auto-created persistent storage in Local Demo Mode
│   ├── middleware/
│   │   ├── authMiddleware.js       # JWT verification guard
│   │   └── errorMiddleware.js      # 404 & centralized error formatter
│   ├── models/
│   │   ├── Student.js              # Mongoose Student schema
│   │   └── User.js                 # Mongoose User schema
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── studentRoutes.js
│   ├── utils/
│   │   ├── constants.js            # Departments, years, regex patterns
│   │   ├── dataService.js          # Unified MongoDB + Local JSON repository layer
│   │   ├── localStore.js           # Atomic JSON file read/write helper
│   │   └── seedData.js             # Idempotent initial admin & 12 sample students
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   │   ├── components/             # Sidebar, Topbar, StatCard, StudentForm, ConfirmModal, Badges
│   │   ├── context/                # AuthContext & ToastContext
│   │   ├── hooks/                  # useDebounce hook
│   │   ├── layouts/                # DashboardLayout
│   │   ├── pages/                  # Login, Register, Dashboard, StudentsList, Add, Edit, Details, Settings, 404
│   │   ├── services/               # Axios API client with JWT interceptors
│   │   ├── utils/                  # Frontend constants, colors, CSV exporter
│   │   ├── App.jsx
│   │   ├── index.css
│   │   └── main.jsx
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vercel.json                 # SPA routing rewrites for Vercel
│   └── vite.config.js
├── .env.example
├── .gitignore
├── render.yaml
└── README.md
```

---

## Local Installation & Running the App

### 1. Install Dependencies

Open two terminals in the project root (`student-management`):

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

> **Windows PowerShell Note:** If `npm` is blocked by PowerShell script execution policy, use `npm.cmd` (e.g., `npm.cmd install` and `npm.cmd run dev`).

### 2. Environment Variables (Optional for Local Demo Mode)

The project works **immediately without a `.env` file** in Local Demo Mode. To customize settings or connect MongoDB Atlas, copy the example files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### 3. Run Backend & Frontend

**Terminal 1 — Start Backend (Port 5000):**
```bash
cd backend
npm run dev
```

**Terminal 2 — Start Frontend (Port 5173):**
```bash
cd frontend
npm run dev
```

Open **http://localhost:5173** in your browser.

---

## Switching Between Local Demo Mode & MongoDB Atlas

### Mode 2: Local Demo Mode (Default when `MONGODB_URI` is empty)
- No database setup required.
- Data persists in `backend/data/db.json` even after restarting the server.
- A visible **Demo Mode** indicator is shown in the sidebar, topbar, login screen, and Settings page.

### Mode 1: MongoDB Atlas
1. Create a free cluster at [MongoDB Atlas](https://www.mongodb.com/atlas).
2. Create a database user and allow network access (e.g., `0.0.0.0/0` for development).
3. Copy your connection string and set it in `backend/.env`:
   ```env
   MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/student_management?retryWrites=true&w=majority
   JWT_SECRET=your_super_secret_key_here
   ```
4. Restart the backend server. It will connect to MongoDB automatically and seed the initial data if the database is empty.

---

## REST API Documentation

Base URL: `http://localhost:5000/api`

### Health Check
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server status and active database mode (`mongodb` or `demo`) |

### Authentication
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | Register a new admin user (`fullName`, `email`, `password`, `confirmPassword`) |
| `POST` | `/api/auth/login` | Public | Authenticate user and receive JWT token |
| `GET` | `/api/auth/me` | Private (JWT) | Get currently authenticated user's profile |
| `PUT` | `/api/auth/profile` | Private (JWT) | Update profile name/department or change password |

### Students (Protected — Requires `Authorization: Bearer <token>`)
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `POST` | `/api/students` | Private (JWT) | Create a new student (enforces unique `registerNumber`) |
| `GET` | `/api/students` | Private (JWT) | List students with `search`, `department`, `year`, `page`, `limit` |
| `GET` | `/api/students/:id` | Private (JWT) | Get full profile details of a student |
| `PUT` | `/api/students/:id` | Private (JWT) | Update an existing student record |
| `DELETE` | `/api/students/:id` | Private (JWT) | Delete a student record |

### Dashboard Analytics
| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | Private (JWT) | Dynamic totals, department distribution, year distribution, and recent 5 students |

---

## Deployment Guide

### Backend on Render
1. Push the repository to GitHub (ensure `.env` and `backend/data/db.json` are excluded via `.gitignore`).
2. In Render, create a **New Web Service** (or use `render.yaml` Blueprint) pointing to `backend`:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add environment variables in Render Dashboard:
   - `NODE_ENV=production`
   - `JWT_SECRET=<strong-random-secret>`
   - `MONGODB_URI=<your-mongodb-atlas-uri>` (optional; Demo Mode activates if omitted)
   - `CLIENT_URL=https://edu-pulse-dun.vercel.app`

### Frontend on Vercel
1. Import the GitHub repository in Vercel and set **Root Directory** to `frontend`.
2. Framework Preset: **Vite** (`npm run build`, output directory: `dist`).
3. Add Environment Variable in Vercel:
   - `VITE_API_URL=https://edupulse-8ilf.onrender.com/api`
4. Redeploy the Vercel frontend after setting `VITE_API_URL`; Vite embeds this value at build time.
5. `frontend/vercel.json` is pre-configured so all React Router routes resolve cleanly without 404s on page refresh.
