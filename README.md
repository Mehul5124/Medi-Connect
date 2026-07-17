# 🏥 MediConnect — Full-Stack Healthcare Platform

> A comprehensive telemedicine and healthcare management platform built with the MERN stack. MediConnect connects patients with doctors through real-time video consultations, appointment scheduling, digital prescriptions, AI health assistance, and medical news.

---

## 📋 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Overview](#-api-overview)
- [User Roles](#-user-roles)
- [Admin Dashboard](#-admin-dashboard)
- [Screenshots](#-screenshots)
- [Security](#-security)
- [License](#-license)

---

## ✨ Features

### 👤 Patient Features
- **Registration & Login** — JWT-based secure authentication
- **Browse Doctors** — Search by specialization, filter by rating, experience, availability
- **Book Appointments** — Schedule in-person or online consultations
- **Video Consultations** — Real-time video calls powered by Agora RTC
- **Live Chat** — Real-time messaging with doctors via Socket.IO
- **View Prescriptions** — Download and print digitally-signed prescriptions
- **Medical Records** — Upload and manage personal medical documents
- **Medicine Reminders** — Set daily medication reminders with push notifications
- **AI Health Assistant** — Ask health questions powered by Google Gemini AI
- **Medical News** — Browse curated medical news articles by category
- **Feedback & Ratings** — Rate doctors after consultations

### 👨‍⚕️ Doctor Features
- **Doctor Registration** — Submit professional profile for admin approval
- **Manage Schedule** — Set weekly availability and appointment slots
- **Appointment Management** — Accept, reject, complete, or reschedule bookings
- **Issue Prescriptions** — Create digital prescriptions with medicine details
- **Medical Records Access** — View patient medical history with permission
- **Video Consultations** — Launch Agora-powered video calls with patients
- **Patient Chat** — Real-time messaging with scheduled patients
- **Feedback View** — Monitor patient ratings and reviews
- **Earnings Dashboard** — Track consultation fees and appointment history

### 🔑 Admin Features
- **Admin Dashboard** — Platform-wide statistics and health overview
- **Doctor Approvals** — Review, approve, or reject doctor applications
- **User Management** — Activate/deactivate users, manage roles
- **Appointment Oversight** — Monitor all appointments with status filters
- **Prescription Management** — Full audit trail of all prescriptions
- **Analytics Dashboard** — Charts for appointments, users, and ratings
- **News Management** — Publish articles, refresh from NewsAPI, delete content
- **System Logs** — Real-time system health and service activity monitor

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| **Node.js + Express.js** | REST API server |
| **MongoDB + Mongoose** | NoSQL database & ODM |
| **Socket.IO** | Real-time chat, notifications, video signaling |
| **Agora RTC + agora-access-token** | Video & audio consultations |
| **JWT (jsonwebtoken)** | Authentication & authorization |
| **bcryptjs** | Password hashing |
| **Cloudinary** | File & image storage |
| **Nodemailer** | Email notifications |
| **Google Generative AI (Gemini)** | AI health assistant |
| **NewsAPI** | Medical news aggregation |
| **Node-cron** | Scheduled jobs (reminders, news refresh) |
| **Helmet + express-rate-limit** | Security middleware |
| **web-push** | Browser push notifications |

### Frontend
| Technology | Purpose |
|---|---|
| **React.js (CRA)** | UI framework |
| **React Router DOM v6** | Client-side routing |
| **Axios** | HTTP client |
| **Socket.IO Client** | Real-time communication |
| **Agora RTC SDK** | Video call integration |
| **Chart.js + react-chartjs-2** | Analytics charts |
| **React Toastify** | Toast notifications |
| **date-fns** | Date formatting |
| **Tailwind CSS** | Utility-first styling |

---

## 📁 Project Structure

```
Medi Connect/
├── backend/
│   ├── config/
│   │   └── db.js                    # MongoDB connection
│   ├── controllers/
│   │   ├── adminController.js       # Admin user/stats management
│   │   ├── adminMedicalController.js# Admin prescriptions & records
│   │   ├── appointmentController.js # Booking, accept/reject/complete
│   │   ├── authController.js        # Register, login, JWT
│   │   ├── chatController.js        # Message CRUD
│   │   ├── doctorController.js      # Doctor profile, schedule, fees
│   │   ├── feedbackController.js    # Ratings and reviews
│   │   ├── geminiController.js      # AI health assistant
│   │   ├── medicalRecordController.js
│   │   ├── medicineController.js    # Reminders
│   │   ├── newsController.js        # News fetch, refresh, CRUD
│   │   ├── notificationController.js
│   │   ├── prescriptionController.js
│   │   ├── userController.js        # Profile update, avatar
│   │   └── videoController.js       # Agora token generation
│   ├── middleware/
│   │   ├── authMiddleware.js        # protect() + restrictTo()
│   │   └── uploadMiddleware.js      # Multer + Cloudinary
│   ├── models/
│   │   ├── Appointment.js
│   │   ├── Chat.js
│   │   ├── Doctor.js
│   │   ├── Feedback.js
│   │   ├── MedicalRecord.js
│   │   ├── Medicine.js
│   │   ├── News.js
│   │   ├── Notification.js
│   │   ├── Prescription.js
│   │   └── User.js
│   ├── routes/
│   │   ├── adminRoutes.js
│   │   ├── adminMedicalRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── authRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── doctorRoutes.js
│   │   ├── feedbackRoutes.js
│   │   ├── geminiRoutes.js
│   │   ├── medicalRecordRoutes.js
│   │   ├── medicineRoutes.js
│   │   ├── newsRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── prescriptionRoutes.js
│   │   ├── userRoutes.js
│   │   └── videoRoutes.js
│   ├── schedulers/
│   │   ├── medicineReminderScheduler.js
│   │   └── newsScheduler.js
│   ├── socket/
│   │   └── socketHandlers.js        # Socket.IO event handlers
│   ├── .env                         # ⚠️ NOT committed to Git
│   ├── package.json
│   └── server.js                    # App entry point
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.js
│   │   │   ├── Footer.js
│   │   │   ├── ProtectedRoute.js
│   │   │   └── ...
│   │   ├── context/
│   │   │   ├── AuthContext.js       # Global auth state
│   │   │   └── SocketContext.js     # Socket.IO context
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── DoctorApproval.js
│   │   │   │   ├── UserManagement.js
│   │   │   │   ├── AppointmentOversight.js
│   │   │   │   ├── Analytics.js
│   │   │   │   ├── NewsManagement.js
│   │   │   │   ├── Prescriptions.js
│   │   │   │   └── SystemLogs.js
│   │   │   ├── doctor/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Appointments.js
│   │   │   │   ├── Prescriptions.js
│   │   │   │   ├── MedicalRecords.js
│   │   │   │   ├── Profile.js
│   │   │   │   ├── Earnings.js
│   │   │   │   └── VideoCall.js
│   │   │   ├── patient/
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── FindDoctors.js
│   │   │   │   ├── BookAppointment.js
│   │   │   │   ├── Appointments.js
│   │   │   │   ├── Prescriptions.js
│   │   │   │   ├── MedicalRecords.js
│   │   │   │   ├── MedicineReminders.js
│   │   │   │   ├── VideoCall.js
│   │   │   │   ├── Chat.js
│   │   │   │   └── AiAssistant.js
│   │   │   ├── Home.js
│   │   │   ├── Login.js
│   │   │   ├── Register.js
│   │   │   └── News.js
│   │   ├── utils/
│   │   │   └── api.js               # Axios instance with base URL
│   │   ├── App.js
│   │   └── index.js
│   ├── .env                         # ⚠️ NOT committed to Git
│   └── package.json
│
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- npm or yarn

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/medi-connect.git
cd medi-connect
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` (see [Environment Variables](#-environment-variables) below).

```bash
npm run dev
# Starts on http://localhost:5000
```

### 3. Frontend Setup

```bash
cd frontend
npm install
```

Create a `.env` file in `frontend/` (see [Environment Variables](#-environment-variables) below).

```bash
npm start
# Starts on http://localhost:3000
```

---

## 🔐 Environment Variables

> ⚠️ **Never commit `.env` files to Git.** Both `backend/.env` and `frontend/.env` are listed in `.gitignore`.

### `backend/.env`

```env
# Server
PORT=5000
NODE_ENV=development

# MongoDB
MONGO_URI=your_mongodb_atlas_connection_string

# JWT
JWT_SECRET=your_strong_jwt_secret_key
JWT_EXPIRES_IN=7d

# Cloudinary (file/image storage)
CLOUDINARY_CLOUD_NAME=your_cloudinary_cloud_name
CLOUDINARY_API_KEY=your_cloudinary_api_key
CLOUDINARY_API_SECRET=your_cloudinary_api_secret

# Email (Nodemailer)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_gmail_app_password

# Google Gemini AI
GEMINI_API_KEY=your_google_gemini_api_key

# NewsAPI
NEWS_API_KEY=your_newsapi_org_key

# Agora (Video Calls)
AGORA_APP_ID=your_agora_app_id
AGORA_APP_CERTIFICATE=your_agora_app_certificate

# Web Push (Push Notifications)
VAPID_PUBLIC_KEY=your_vapid_public_key
VAPID_PRIVATE_KEY=your_vapid_private_key

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3000
```

### `frontend/.env`

```env
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_SOCKET_URL=http://localhost:5000
REACT_APP_AGORA_APP_ID=your_agora_app_id
REACT_APP_VAPID_PUBLIC_KEY=your_vapid_public_key
```

---

## 🗺 API Overview

All API routes are prefixed with `/api`.

| Route Prefix | Description | Auth Required |
|---|---|---|
| `POST /auth/register` | Register patient/doctor | ❌ |
| `POST /auth/login` | Login & get JWT | ❌ |
| `GET /doctors` | List all approved doctors | ❌ |
| `GET /doctors/:id` | Doctor profile | ❌ |
| `GET /appointments` | User's appointments | ✅ Patient/Doctor |
| `POST /appointments` | Book appointment | ✅ Patient |
| `GET /appointments/all/list` | All appointments | ✅ Admin |
| `POST /prescriptions` | Create prescription | ✅ Doctor |
| `GET /prescriptions` | Patient's prescriptions | ✅ Patient |
| `GET /prescriptions/all/list` | All prescriptions | ✅ Admin |
| `GET /medical-records` | Medical records | ✅ Patient/Doctor |
| `GET /news` | Get medical news | ❌ |
| `POST /news/refresh` | Refresh from NewsAPI | ✅ Admin |
| `POST /video/token` | Generate Agora token | ✅ |
| `GET /admin/dashboard-stats` | Platform statistics | ✅ Admin |
| `GET /admin/users` | All users | ✅ Admin |
| `PATCH /admin/doctors/:id/approve` | Approve doctor | ✅ Admin |
| `POST /gemini/ask` | AI health question | ✅ |
| `GET /chat/:userId` | Chat messages | ✅ |
| `GET /notifications` | User notifications | ✅ |

---

## 👥 User Roles

| Role | Registration | Access |
|---|---|---|
| **Patient** | Self-register | Book appointments, video calls, prescriptions, AI assistant |
| **Doctor** | Self-register → Admin approval required | Manage schedule, issue prescriptions, accept calls |
| **Admin** | Pre-seeded or manually created | Full platform access, approvals, analytics |

### Role-Based Route Protection
- `protect` middleware — verifies JWT token
- `restrictTo('admin')` — admin-only routes
- `restrictTo('doctor')` — doctor-only routes
- `restrictTo('patient')` — patient-only routes

---

## 🖥 Admin Dashboard

The admin panel (`/admin/*`) provides full platform oversight with a premium dark-themed UI:

| Page | Route | Description |
|---|---|---|
| Dashboard | `/admin/dashboard` | Stats overview, quick actions, health bars |
| Doctor Approvals | `/admin/doctor-approval` | Review and approve/reject doctor applications |
| User Management | `/admin/users` | Search, filter, activate/deactivate/delete users |
| Appointment Oversight | `/admin/appointments` | All appointments with status filter tabs |
| Analytics | `/admin/analytics` | Charts, completion rate, satisfaction score |
| Prescriptions | `/admin/prescriptions` | Audit trail for all prescriptions |
| News Management | `/admin/news` | Publish articles, refresh NewsAPI, delete |
| System Logs | `/admin/logs` | Live service health monitor |

---

## 🔒 Security

- **JWT Authentication** — All protected routes require a valid token in `Authorization: Bearer <token>` header
- **Password Hashing** — bcryptjs (12 salt rounds)
- **Helmet.js** — Sets secure HTTP headers
- **CORS** — Restricted to configured frontend URL
- **Rate Limiting** — Express rate limit on auth routes
- **Input Validation** — express-validator on all input endpoints
- **Role-Based Access Control** — `restrictTo()` middleware guards all sensitive routes
- **Environment Variables** — All secrets in `.env`, never hardcoded

> ⚠️ **Important for deployment:** Ensure your `.env` files are in `.gitignore` before pushing to GitHub. Rotate any API keys that may have been accidentally exposed.

---

## 📦 Key Dependencies

### Backend
```json
{
  "express": "^4.x",
  "mongoose": "^8.x",
  "socket.io": "^4.x",
  "jsonwebtoken": "^9.x",
  "bcryptjs": "^2.x",
  "cloudinary": "^2.x",
  "nodemailer": "^6.x",
  "@google/generative-ai": "^0.x",
  "agora-access-token": "^2.x",
  "node-cron": "^3.x",
  "helmet": "^8.x",
  "express-rate-limit": "^7.x",
  "web-push": "^3.x",
  "dotenv": "^16.x"
}
```

### Frontend
```json
{
  "react": "^18.x",
  "react-router-dom": "^6.x",
  "axios": "^1.x",
  "socket.io-client": "^4.x",
  "agora-rtc-sdk-ng": "^4.x",
  "chart.js": "^4.x",
  "react-chartjs-2": "^5.x",
  "react-toastify": "^10.x",
  "date-fns": "^3.x"
}
```

---

## 🗓 Scheduled Jobs

| Job | Schedule | Description |
|---|---|---|
| Medicine Reminders | Every minute | Checks due reminders, sends push notifications & emails |
| News Refresh | Every 6 hours | Fetches latest medical news from NewsAPI |

---

## 🎥 Video Consultation Flow

1. Patient books appointment → Doctor accepts
2. At consultation time, both parties click "Start Video Call"
3. Frontend requests Agora token from `/api/video/token`
4. Both join the same Agora channel using `appointmentId` as channel name
5. Real-time audio/video call begins via Agora RTC SDK
6. After call, doctor can issue a digital prescription

---

## 💬 Real-Time Features (Socket.IO)

| Event | Direction | Description |
|---|---|---|
| `join_chat` | Client → Server | Join a chat room |
| `send_message` | Client → Server | Send a message |
| `receive_message` | Server → Client | Receive a message |
| `notification` | Server → Client | New notification alert |
| `doctor_online` | Client → Server | Doctor marks themselves online |
| `call_initiated` | Client → Server | Signal incoming video call |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Commit changes: `git commit -m 'Add my feature'`
4. Push: `git push origin feature/my-feature`
5. Open a Pull Request

---

## 📄 License

This project is for educational purposes. All rights reserved © 2025 MediConnect Team.

---

<div align="center">
  <p>Built with ❤️ using the MERN Stack</p>
  <p>
    <strong>MongoDB</strong> · <strong>Express.js</strong> · <strong>React.js</strong> · <strong>Node.js</strong>
  </p>
</div>
