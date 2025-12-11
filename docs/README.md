# 🏥 MediConnect - Complete Healthcare Management System

## 📋 Overview
MediConnect is a comprehensive healthcare management platform with role-based access for Admin, Doctors, and Patients.

## ✨ Key Features
1. **Symptom Checker** - AI-powered symptom assessment
2. **Find Doctor & Book Appointment** - Search and book instantly
3. **Digital Prescriptions** - Secure prescription management
4. **Medical Reminder & Pharmacy** - Medicine reminders with pharmacy links
5. **24/7 Chatbot Assistant** - AI-powered support
6. **Lab Test Booking & Reports** - Complete lab management
7. **Video Call Consultation** - WebRTC-based video calls
8. **Personal Dashboards** - Role-based dashboards for all users
9. **Medical News Section** - Latest verified medical news
10. **Patient Record Management** - Secure health records
11. **Ratings & Feedback System** - Doctor/lab reviews
12. **Role-Based Authentication** - Secure multi-role access
13. **Smart Calendar Integration** - Google Calendar sync
14. **Doctor-Doctor Chat** - Collaboration for second opinions

## 🛠️ Tech Stack
- **Frontend**: React.js, TailwindCSS, Socket.io-client
- **Backend**: Node.js, Express.js, Socket.io
- **Database**: MongoDB with Mongoose
- **Authentication**: JWT + bcrypt
- **File Storage**: Cloudinary / AWS S3
- **Video Calls**: WebRTC / Agora API
- **Calendar**: Google Calendar API
- **Notifications**: FCM (Firebase Cloud Messaging)

## 📁 Project Structure
```
MediConnect/
├── backend/              # Node.js backend
├── frontend/             # React frontend
├── docs/                 # Documentation
└── README.md
```

## 🚀 Getting Started

### Backend Setup
```bash
cd backend
npm install
cp .env.example .env
# Configure your .env file
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## 🔐 Access Points
- **Patient/Doctor**: `/login` and `/signup`
- **Admin**: `/admin/login` (hidden secure route)

## 👥 User Roles
1. **Admin** - Full system control
2. **Doctor** - Manage appointments, prescriptions, consultations
3. **Patient** - Book appointments, manage health records

## 📄 License
MIT License
