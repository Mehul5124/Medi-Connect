# 🚀 Medi Connect Deployment Guide

This guide will walk you through deploying Medi Connect with the backend on Render and frontend on Vercel.

---

## 📋 Prerequisites

Before starting, make sure you have:
- ✅ MongoDB Atlas account (free tier) - [Sign up here](https://www.mongodb.com/cloud/atlas/register)
- ✅ Render account - [Sign up here](https://render.com/)
- ✅ Vercel account - [Sign up here](https://vercel.com/)
- ✅ GitHub repository (already done ✓)

---

## 🗄️ Step 1: Set Up MongoDB Atlas

1. **Create a MongoDB Atlas Cluster:**
   - Go to https://cloud.mongodb.com/
   - Click "Build a Database" → Choose "FREE" (M0 Sandbox)
   - Select a cloud provider and region (choose one close to Oregon for better performance with Render)
   - Click "Create Cluster"

2. **Configure Database Access:**
   - Go to "Database Access" in the left sidebar
   - Click "Add New Database User"
   - Choose "Password" authentication
   - Create a username and strong password (save these!)
   - Set "Database User Privileges" to "Read and write to any database"
   - Click "Add User"

3. **Configure Network Access:**
   - Go to "Network Access" in the left sidebar
   - Click "Add IP Address"
   - Click "Allow Access from Anywhere" (0.0.0.0/0)
   - Click "Confirm"

4. **Get Your Connection String:**
   - Go to "Database" in the left sidebar
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string (looks like: `mongodb+srv://username:<password>@cluster.mongodb.net/`)
   - Replace `<password>` with your actual password
   - Add database name: `mongodb+srv://username:password@cluster.mongodb.net/mediconnect`
   - **Save this connection string - you'll need it!**

---

## 🔧 Step 2: Deploy Backend on Render

1. **Create a New Web Service:**
   - Go to https://dashboard.render.com/
   - Click "New +" → "Web Service"
   - Connect your GitHub account if not already connected
   - Select your `Medi-Connect` repository

2. **Configure the Service:**
   - **Name:** `medi-connect-backend` (or your preferred name)
   - **Region:** Oregon (or closest to you)
   - **Branch:** `main`
   - **Root Directory:** Leave empty
   - **Runtime:** `Node`
   - **Build Command:** `cd backend && npm install`
   - **Start Command:** `cd backend && npm start`
   - **Plan:** Free

3. **Add Environment Variables:**
   Click "Advanced" → "Add Environment Variable" and add these:

   ```
   NODE_ENV=production
   PORT=5000
   MONGODB_URI=<your-mongodb-atlas-connection-string>
   JWT_SECRET=<generate-a-random-32-character-string>
   JWT_EXPIRE=7d
   FRONTEND_URL=<will-add-after-vercel-deployment>
   
   # Optional - Add these if you have the services configured:
   CLOUDINARY_CLOUD_NAME=<your-cloudinary-name>
   CLOUDINARY_API_KEY=<your-cloudinary-key>
   CLOUDINARY_API_SECRET=<your-cloudinary-secret>
   
   EMAIL_SERVICE=gmail
   EMAIL_USER=<your-email@gmail.com>
   EMAIL_PASSWORD=<your-gmail-app-password>
   
   AGORA_APP_ID=<your-agora-app-id>
   AGORA_APP_CERTIFICATE=<your-agora-certificate>
   
   NEWS_API_KEY=<your-news-api-key>
   ```

   **To generate JWT_SECRET:**
   ```powershell
   # Run this in PowerShell:
   -join ((48..57) + (65..90) + (97..122) | Get-Random -Count 32 | ForEach-Object {[char]$_})
   ```

4. **Deploy:**
   - Click "Create Web Service"
   - Wait for deployment (5-10 minutes)
   - Once deployed, you'll get a URL like: `https://medi-connect-backend.onrender.com`
   - **Save this URL!**

---

## 🎨 Step 3: Deploy Frontend on Vercel

1. **Update Frontend Configuration:**
   - Before deploying, we need to update the backend API URL in the frontend
   - The frontend config file is: `frontend/src/config.js`
   - Update it with your Render backend URL (we'll do this next)

2. **Deploy to Vercel:**
   - Go to https://vercel.com/
   - Click "Add New" → "Project"
   - Import your `Medi-Connect` repository
   - Configure:
     - **Framework Preset:** Create React App
     - **Root Directory:** `frontend`
     - **Build Command:** `npm run build`
     - **Output Directory:** `build`

3. **Add Environment Variables:**
   Click "Environment Variables" and add:
   ```
   REACT_APP_API_URL=<your-render-backend-url>
   ```
   Example: `REACT_APP_API_URL=https://medi-connect-backend.onrender.com`

4. **Deploy:**
   - Click "Deploy"
   - Wait for deployment (3-5 minutes)
   - You'll get a URL like: `https://medi-connect-xxx.vercel.app`

---

## 🔄 Step 4: Update CORS Configuration

After deploying the frontend, update the backend environment variables:

1. Go back to Render dashboard
2. Find your backend service
3. Go to "Environment" tab
4. Update `FRONTEND_URL` with your Vercel URL
5. Save changes (this will redeploy automatically)

---

## ✅ Step 5: Verify Deployment

1. **Test Backend:**
   - Visit `https://your-backend-url.onrender.com/`
   - You should see a response from the server

2. **Test Frontend:**
   - Visit your Vercel URL
   - Try logging in/signing up
   - Check if all features work

3. **Check Logs:**
   - **Render:** Dashboard → Your Service → Logs
   - **Vercel:** Dashboard → Your Project → Deployments → View Function Logs

---

## 🔑 Important Configuration Files

### Frontend Environment Variables
Create a `.env.production` file in the `frontend` folder (don't commit this):
```env
REACT_APP_API_URL=https://your-backend-url.onrender.com
```

### Backend Environment Variables
All set in Render dashboard (already done above)

---

## 📝 Post-Deployment Checklist

- [ ] MongoDB Atlas is running and accessible
- [ ] Backend deployed on Render successfully
- [ ] Frontend deployed on Vercel successfully
- [ ] CORS configured with correct frontend URL
- [ ] Environment variables set correctly on both platforms
- [ ] Can sign up/login successfully
- [ ] Can create appointments
- [ ] Video calls working (if Agora configured)
- [ ] File uploads working (if Cloudinary configured)
- [ ] Email notifications working (if email configured)

---

## 🐛 Common Issues & Solutions

### Issue: Backend fails to start on Render
**Solution:** Check logs in Render dashboard. Usually missing environment variables or MongoDB connection issues.

### Issue: Frontend can't connect to backend
**Solution:** 
1. Check REACT_APP_API_URL is set correctly in Vercel
2. Verify CORS is configured with correct frontend URL in Render
3. Make sure backend is running (check Render logs)

### Issue: MongoDB connection timeout
**Solution:**
1. Check MongoDB Atlas Network Access allows 0.0.0.0/0
2. Verify connection string is correct (password, cluster URL)
3. Check database user has correct permissions

### Issue: 502 Bad Gateway on Render
**Solution:** 
1. Free tier on Render spins down after 15 minutes of inactivity
2. First request after inactivity takes ~30 seconds to wake up
3. Consider upgrading to paid tier for always-on service

---

## 🔄 Redeployment

### To redeploy Backend (Render):
- Push changes to GitHub `main` branch
- Render auto-deploys on push
- Or manually: Dashboard → Service → Manual Deploy

### To redeploy Frontend (Vercel):
- Push changes to GitHub `main` branch
- Vercel auto-deploys on push
- Or manually: Dashboard → Project → Redeploy

---

## 💰 Cost Breakdown

- **MongoDB Atlas (Free Tier):** $0/month (512MB storage)
- **Render (Free Tier):** $0/month (750 hours/month, spins down after 15min inactivity)
- **Vercel (Free Tier):** $0/month (100GB bandwidth)

**Total: $0/month** for hobby/testing purposes! 🎉

---

## 🆘 Need Help?

If you encounter issues:
1. Check the service logs (Render/Vercel dashboards)
2. Verify all environment variables are set correctly
3. Check MongoDB Atlas connection and network access
4. Review the error messages in browser console (F12)

---

**🎉 Congratulations! Your Medi Connect application is now live!**
