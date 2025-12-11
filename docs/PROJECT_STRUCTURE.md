# 📁 MediConnect Complete Project Structure

## 🏗️ Project Overview
```
Medi Connect/
├── backend/                    # Node.js Express Backend
│   ├── config/
│   │   └── database.js        # MongoDB connection config
│   ├── controllers/           # Business logic
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── appointmentController.js
│   │   ├── prescriptionController.js
│   │   ├── labTestController.js
│   │   ├── chatController.js
│   │   ├── notificationController.js
│   │   ├── feedbackController.js
│   │   ├── newsController.js
│   │   ├── symptomController.js
│   │   ├── reminderController.js
│   │   ├── videoCallController.js
│   │   └── adminController.js
│   ├── middleware/            # Express middleware
│   │   ├── authMiddleware.js  # JWT authentication
│   │   ├── errorHandler.js    # Global error handler
│   │   ├── validator.js       # Request validation
│   │   └── uploadMiddleware.js # File upload handling
│   ├── models/                # MongoDB Schemas
│   │   ├── User.js            # User model (Patient/Doctor/Admin)
│   │   ├── Appointment.js
│   │   ├── Prescription.js
│   │   ├── LabTest.js
│   │   ├── Feedback.js
│   │   ├── Reminder.js
│   │   ├── Chat.js
│   │   ├── Notification.js
│   │   └── News.js
│   ├── routes/                # API routes
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── appointmentRoutes.js
│   │   ├── prescriptionRoutes.js
│   │   ├── labTestRoutes.js
│   │   ├── chatRoutes.js
│   │   ├── notificationRoutes.js
│   │   ├── feedbackRoutes.js
│   │   ├── newsRoutes.js
│   │   ├── symptomRoutes.js
│   │   ├── reminderRoutes.js
│   │   ├── videoCallRoutes.js
│   │   └── adminRoutes.js
│   ├── .env.example           # Environment variables template
│   ├── .gitignore
│   ├── package.json
│   └── server.js              # Express server entry point
│
├── frontend/                  # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── assets/           # Images, icons, etc.
│   │   ├── components/       # Reusable components (to be added)
│   │   │   ├── common/      # Buttons, Cards, Modals, etc.
│   │   │   ├── layout/      # Navbar, Sidebar, Footer
│   │   │   └── forms/       # Form components
│   │   ├── context/
│   │   │   └── AuthContext.js # Authentication context
│   │   ├── pages/
│   │   │   ├── public/       # Public pages
│   │   │   │   ├── HomePage.js
│   │   │   │   ├── LoginPage.js
│   │   │   │   └── SignupPage.js
│   │   │   ├── patient/      # Patient panel
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── FindDoctor.js
│   │   │   │   ├── MyAppointments.js
│   │   │   │   ├── MyPrescriptions.js
│   │   │   │   ├── LabTests.js
│   │   │   │   ├── SymptomChecker.js
│   │   │   │   ├── Reminders.js
│   │   │   │   └── Profile.js
│   │   │   ├── doctor/       # Doctor panel
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── Appointments.js
│   │   │   │   ├── PatientManagement.js
│   │   │   │   ├── CreatePrescription.js
│   │   │   │   ├── LabReviews.js
│   │   │   │   ├── DoctorChat.js
│   │   │   │   └── Profile.js
│   │   │   ├── admin/        # Admin panel
│   │   │   │   ├── AdminLoginPage.js
│   │   │   │   ├── Dashboard.js
│   │   │   │   ├── UserManagement.js
│   │   │   │   ├── DoctorApproval.js
│   │   │   │   ├── AppointmentOversight.js
│   │   │   │   ├── NewsManagement.js
│   │   │   │   ├── SystemLogs.js
│   │   │   │   └── Analytics.js
│   │   │   └── shared/       # Shared across roles
│   │   │       ├── VideoCall.js
│   │   │       ├── Chat.js
│   │   │       ├── Notifications.js
│   │   │       └── MedicalNews.js
│   │   ├── utils/
│   │   │   ├── api.js        # Axios configuration
│   │   │   ├── socket.js     # Socket.io configuration
│   │   │   ├── dateUtils.js  # Date formatting utilities
│   │   │   └── helpers.js    # General helper functions
│   │   ├── App.js            # Main app component with routes
│   │   ├── index.js          # React entry point
│   │   └── index.css         # Tailwind CSS
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   └── tailwind.config.js
│
├── docs/                      # Documentation
│   └── PROJECT_STRUCTURE.md  # This file
└── README.md                  # Main project README
```

## 🔐 Authentication Flow

### Regular Users (Patient/Doctor)
- **Signup**: `/signup` → Register as Patient or Doctor
- **Login**: `/login` → Regular user login
- **Access**: JWT token stored in localStorage

### Admin
- **Login**: `/admin/login` → Separate secure admin portal
- **Access**: Hidden route, JWT token with admin role verification

## 🌐 API Endpoints Structure

### Auth Routes (`/api/auth`)
- POST `/register` - Register patient/doctor
- POST `/login` - Login patient/doctor
- POST `/admin/login` - Admin login (separate)
- POST `/forgot-password`
- POST `/reset-password/:token`
- POST `/verify-email/:token`

### User Routes (`/api/users`)
- GET `/profile` - Get current user profile
- PUT `/profile` - Update profile
- POST `/upload-profile-image` - Upload profile image
- GET `/doctors` - Get all doctors (for patient search)
- GET `/doctors/:id` - Get doctor by ID
- PUT `/doctor/availability` - Update doctor availability

### Appointment Routes (`/api/appointments`)
- POST `/` - Create appointment (Patient)
- GET `/my-appointments` - Get user's appointments
- GET `/:id` - Get appointment details
- PATCH `/:id/accept` - Accept appointment (Doctor)
- PATCH `/:id/reject` - Reject appointment (Doctor)
- PATCH `/:id/cancel` - Cancel appointment
- PATCH `/:id/complete` - Mark as completed (Doctor)
- GET `/all/list` - All appointments (Admin)

### Prescription Routes (`/api/prescriptions`)
- POST `/` - Create prescription (Doctor)
- POST `/upload` - Upload prescription file (Doctor)
- GET `/my-prescriptions` - Get patient prescriptions
- GET `/:id` - Get prescription details
- GET `/:id/download` - Download prescription

### Lab Test Routes (`/api/lab-tests`)
- POST `/` - Book lab test (Patient)
- POST `/:id/upload-report` - Upload report (Patient)
- GET `/my-tests` - Get patient tests
- PUT `/:id/review` - Review lab test (Doctor)

### Chat Routes (`/api/chat`)
- POST `/create` - Create/get chat
- GET `/my-chats` - Get all chats
- GET `/:chatId/messages` - Get messages
- POST `/:chatId/messages` - Send message
- GET `/doctor-chats` - Doctor-to-doctor chats

### Other Routes
- `/api/notifications` - Notification management
- `/api/feedback` - Ratings & reviews
- `/api/news` - Medical news
- `/api/symptoms` - Symptom checker
- `/api/reminders` - Medicine reminders
- `/api/video` - Video call tokens
- `/api/admin` - Admin operations

## 🎨 Frontend Routes

### Public Routes
- `/` - Home page
- `/login` - Patient/Doctor login
- `/signup` - Patient/Doctor signup
- `/admin/login` - Admin login (hidden secure route)

### Patient Routes (Protected)
- `/patient/dashboard`
- `/patient/find-doctor`
- `/patient/appointments`
- `/patient/prescriptions`
- `/patient/lab-tests`
- `/patient/symptom-checker`
- `/patient/reminders`
- `/patient/profile`

### Doctor Routes (Protected)
- `/doctor/dashboard`
- `/doctor/appointments`
- `/doctor/patients`
- `/doctor/prescriptions/create`
- `/doctor/lab-reviews`
- `/doctor/chat`
- `/doctor/profile`

### Admin Routes (Protected)
- `/admin/dashboard`
- `/admin/users`
- `/admin/doctor-approval`
- `/admin/appointments`
- `/admin/news`
- `/admin/logs`
- `/admin/analytics`

### Shared Routes (All Authenticated Users)
- `/video-call/:appointmentId`
- `/chat`
- `/notifications`
- `/news`

## 🔧 Key Technologies

### Backend
- **Node.js** + **Express.js** - Server framework
- **MongoDB** + **Mongoose** - Database
- **JWT** - Authentication
- **Socket.io** - Real-time features
- **Bcrypt** - Password hashing
- **Multer** - File uploads
- **Cloudinary** - Cloud storage

### Frontend
- **React 18** - UI library
- **React Router v6** - Routing
- **TailwindCSS** - Styling
- **Axios** - HTTP client
- **Socket.io-client** - Real-time
- **React Toastify** - Notifications
- **Chart.js** - Analytics charts
- **Agora** - Video calls

## 📋 Next Steps

1. **Install Dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd frontend
   npm install
   ```

2. **Configure Environment**
   - Copy `.env.example` to `.env` in both folders
   - Update database connection, API keys, etc.

3. **Run Development Servers**
   ```bash
   # Backend (Terminal 1)
   cd backend
   npm run dev
   
   # Frontend (Terminal 2)
   cd frontend
   npm start
   ```

4. **Implement Features**
   - All controllers are placeholders - implement business logic
   - Add reusable components (buttons, cards, forms)
   - Implement real-time notifications with Socket.io
   - Add video call integration (Agora SDK)
   - Implement chatbot logic
   - Add Google Calendar integration
   - Create admin analytics dashboard

## 🚀 Development Priority

1. ✅ Authentication system (Basic structure done)
2. ⏳ User profile management
3. ⏳ Appointment booking workflow
4. ⏳ Doctor approval system (Admin)
5. ⏳ Prescription management
6. ⏳ Lab test management
7. ⏳ Real-time chat
8. ⏳ Video consultations
9. ⏳ Notifications system
10. ⏳ Medicine reminders
11. ⏳ Symptom checker
12. ⏳ Medical news
13. ⏳ Analytics dashboard
14. ⏳ Calendar integration

## 📝 Notes

- All controller functions are placeholders returning "To be implemented"
- Database models are complete and ready to use
- Routes are set up with proper authentication middleware
- Frontend has routing structure but pages need implementation
- Socket.io is configured for real-time features
- File upload middleware is ready for prescription/lab report uploads
