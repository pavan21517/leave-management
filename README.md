# 🏢 Employee Attendance & Leave Management System

A full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) HR management platform with attendance tracking, leave management, role-based dashboards, and analytics.

---

## 🚀 Features

### 👤 Authentication
- Register & Login with JWT
- Role-based access (Admin / Employee)
- Protected routes, token auto-refresh
- Password hashing with bcryptjs

### 📋 Attendance
- Daily check-in / check-out
- Auto status detection (Present / Late / Half Day)
- Duplicate attendance prevention
- Monthly filters, history table
- CSV export

### 📅 Leave Management
- Apply / Edit / Delete leave requests
- Admin approval/rejection workflow
- Leave types: Sick, Casual, Paid, Emergency
- Overlap prevention, date validation

### 📊 Dashboard & Analytics
- Employee dashboard with quick check-in widget
- Admin dashboard with Pie & Bar charts (Recharts)
- 6-month attendance trend line chart
- Stats cards for all key metrics

### 🎨 UI/UX
- Dark / Light mode toggle
- Fully responsive (mobile, tablet, desktop)
- Skeleton loaders, toast notifications
- Modern card-based design with Tailwind CSS

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Vite, Tailwind CSS v3 |
| State | Context API |
| Charts | Recharts |
| HTTP | Axios |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcryptjs |

---

## 📁 Project Structure

```
Leave management/
├── backend/
│   ├── config/db.js
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── utils/
│   ├── .env
│   └── server.js
└── frontend/
    ├── src/
    │   ├── context/
    │   ├── hooks/
    │   ├── layouts/
    │   ├── pages/
    │   ├── services/
    │   └── utils/
    └── vite.config.js
```

---

## ⚙️ Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB running locally on port 27017

### 1. Backend Setup

```bash
cd backend
npm install
```

Create `.env` (already included):
```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/leave_management
JWT_SECRET=supersecretjwtkey2024leavemanagement
JWT_EXPIRE=30d
```

Start backend:
```bash
npm run dev
```

Backend runs on: `http://localhost:5000`

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:3000`

---

## 🔑 Demo Accounts

Use the **Demo Admin** / **Demo Employee** buttons on the login page, or register your own accounts:

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@hrmanager.com | admin123 |
| Employee | employee@hrmanager.com | emp123 |

> Register these via the `/register` page first.

---

## 📡 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |

### Attendance
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/attendance/checkin | Mark check-in |
| PUT | /api/attendance/checkout | Mark check-out |
| GET | /api/attendance/today | Today's record |
| GET | /api/attendance/stats | Monthly stats |
| GET | /api/attendance | All records (with filters) |

### Leave
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/leave | Apply leave |
| GET | /api/leave | Get leaves |
| PUT | /api/leave/:id | Update leave |
| DELETE | /api/leave/:id | Delete leave |
| PUT | /api/leave/:id/status | Admin approve/reject |
| GET | /api/leave/stats | Leave statistics |

### Employees (Admin)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/employees | All employees |
| GET | /api/employees/:id | Employee detail |
| PUT | /api/employees/:id | Update employee |
| DELETE | /api/employees/:id | Delete employee |

---

## 🌙 Dark Mode

Toggle dark mode from the top-right moon/sun icon. Preference is saved to `localStorage`.

---

## 📤 CSV Export

Export attendance and leave data from the Attendance, Leave, and Reports pages using the **Export CSV** button.

---

## 📄 License

MIT © 2024 HR Manager
