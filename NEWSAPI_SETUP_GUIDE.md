# 🔑 NewsAPI Setup Guide - Get More Medical News!

## Why NewsAPI?

✅ **100% FREE** - No credit card required
✅ **100 requests/day** - Perfect for development
✅ **Reliable** - Used by millions of developers
✅ **Medical News** - Access to healthcare and medical sources
✅ **Real-time** - Get the latest news automatically

---

## 📝 Step-by-Step Setup (5 Minutes)

### Step 1: Sign Up for NewsAPI

1. **Go to:** https://newsapi.org/

2. **Click** the **"Get API Key"** button (top right corner)

3. **Fill out the registration form:**
   - First Name
   - Last Name  
   - Email Address
   - Password
   - Country
   - Organization/Project name: `MediConnect`

4. **Choose Plan:** Select **"Developer"** (FREE)
   - 100 requests per day
   - No credit card needed
   - Perfect for your project!

5. **Verify Email:** Check your email and click the verification link

6. **Copy Your API Key:** 
   - After login, you'll see your API key on the dashboard
   - It looks like: `a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6`

---

### Step 2: Add API Key to Your Project

1. **Open:** `backend/.env` file

2. **Find this line:**
   ```env
   NEWS_API_KEY=your_newsapi_key_here
   ```

3. **Replace with your actual key:**
   ```env
   NEWS_API_KEY=a1b2c3d4e5f6g7h8i9j0k1l2m3n4o5p6
   ```

4. **Save the file**

---

### Step 3: Restart Backend Server

```bash
# Stop current server (Ctrl+C in terminal)
# Then restart:
cd backend
node server.js
```

The scheduler will automatically start and fetch news every 6 hours!

---

## 🚀 How to Get News Immediately

### Option 1: Wait for Auto-Refresh (Easy)
The system automatically fetches news:
- Every 6 hours (00:00, 06:00, 12:00, 18:00)
- When server starts

### Option 2: Manual Refresh (Instant)

You can manually trigger a news refresh using an API call:

#### Using PowerShell:
```powershell
# First, login as admin and get your token
$token = "your_admin_jwt_token_here"

# Then refresh news
Invoke-RestMethod -Uri "http://localhost:5000/api/news/refresh" `
  -Method POST `
  -Headers @{ "Authorization" = "Bearer $token" }
```

#### Using the Admin Panel (Recommended):
1. Login as admin
2. Navigate to News Management
3. Click "Refresh News" button

---

## 📊 What You'll Get

With NewsAPI, you'll automatically get:

- **✅ Latest Medical News** from sources like:
  - Medical News Today
  - WebMD
  - Healthline
  - WHO
  - CDC
  - Medical journals
  - Health tech news

- **✅ Categorized by:**
  - General Health
  - COVID-19
  - Research & Studies
  - Medical Technology
  - Wellness & Fitness
  - Diseases & Treatments
  - Vaccinations

- **✅ With Full Details:**
  - Title
  - Summary
  - Full content
  - Images
  - Source name
  - Publication date
  - Author

---

## 🎯 Free Plan Limits

- **100 requests/day** - More than enough!
- Each news refresh uses 7 requests (one per category)
- Auto-refresh 4x per day = 28 requests
- Leaves 72 requests for manual use

### Tips to Maximize Free Plan:
1. ✅ Let auto-refresh handle updates (4x daily)
2. ✅ Don't manually refresh unless needed
3. ✅ News is cached in your database (no API calls when users view)

---

## 🔍 Alternative Free News Sources (Optional)

If you want even more news sources:

### 1. **PubMed Central API** (Medical Research)
- Free, no API key needed
- Medical research papers
- URL: https://www.ncbi.nlm.nih.gov/pmc/tools/developers/

### 2. **WHO RSS Feeds** (Official Health News)
- Free, no API key needed
- World Health Organization news
- URL: https://www.who.int/news/rss

### 3. **Medical News Today RSS**
- Free, no API key needed
- General medical news
- URL: https://www.medicalnewstoday.com/rss

---

## 🛠️ Testing Your Setup

After adding your API key and restarting:

### Test 1: Check if API key is working
```bash
# In backend folder
node -e "console.log(process.env.NEWS_API_KEY)"
```
Should show your API key (not "your_newsapi_key_here")

### Test 2: Manually fetch news
```bash
# Run the populate script
cd backend
node scripts/populateNews.js
```

### Test 3: View news in frontend
1. Open browser: http://localhost:3000
2. Login as patient or doctor
3. Click "Medical News" in sidebar
4. You should see articles!

---

## 📈 Monitoring Usage

To check your API usage:
1. Visit https://newsapi.org/
2. Login to your account
3. Go to "Dashboard"
4. See requests used today

---

## 🚨 Troubleshooting

### Problem: "Unauthorized" error
**Solution:** 
- Check if API key is correctly copied (no extra spaces)
- Verify email is confirmed
- Make sure you're on Developer plan

### Problem: No news showing
**Solution:**
- Restart backend server
- Check logs for errors
- Run populate script manually
- Check MongoDB has news documents

### Problem: Rate limit exceeded
**Solution:**
- You've used 100 requests today
- Wait until midnight (resets daily)
- Reduce manual refresh frequency

---

## 🎉 You're All Set!

Once you add your NewsAPI key:

1. ✅ Backend will auto-fetch news every 6 hours
2. ✅ Database stays updated with latest medical news
3. ✅ Users see fresh content without Google searching
4. ✅ Categories automatically populated
5. ✅ Images and sources included
6. ✅ 100% automated!

---

## 📞 Need Help?

- **NewsAPI Docs:** https://newsapi.org/docs
- **NewsAPI Support:** support@newsapi.org
- **Status Page:** https://newsapi.org/status

---

## 💰 Upgrade Options (Optional - Not Needed Now)

If you ever need more (after launching):

| Plan | Requests | Price |
|------|----------|-------|
| Developer | 100/day | **FREE** ✅ |
| Business | 250,000/month | $449/mo |
| Enterprise | Unlimited | Custom |

**For your project:** Developer plan is perfect! 🎯

---

Remember: You already have **12 sample articles** in your database, so your feature works even without the API key. The API key just adds real-time updates! 🚀
