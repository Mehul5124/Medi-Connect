# Medical News Feature - Setup Guide

## Overview
The Medical News feature fetches real-time medical news from external APIs, caches them in the database, and displays them to both patients and doctors with category filtering, search, and pagination.

## Implementation Details

### Backend Components

#### 1. **News Controller** (`backend/controllers/newsController.js`)
- Fetches news from NewsAPI (free tier)
- Caches news in MongoDB
- Provides filtering, search, and pagination
- Auto-refreshes news every 6 hours

#### 2. **News Routes** (`backend/routes/newsRoutes.js`)
- `GET /api/news` - Get all news (with filters)
- `GET /api/news/categories` - Get categories with counts
- `GET /api/news/:id` - Get single news article
- `POST /api/news/refresh` - Manual refresh (admin only)

#### 3. **News Scheduler** (`backend/services/newsScheduler.js`)
- Automatically refreshes news every 6 hours
- Runs at 00:00, 06:00, 12:00, and 18:00 daily

### Frontend Components

#### 1. **MedicalNews Component** (`frontend/src/pages/shared/MedicalNews.js`)
- Beautiful Tailwind CSS design
- Category filtering (General, COVID-19, Research, Technology, Wellness, Diseases, Vaccination)
- Search functionality
- Responsive grid layout
- Modal for full article view
- Pagination support

## Setup Instructions

### Step 1: Get NewsAPI Key (Free)

1. Visit https://newsapi.org/
2. Click "Get API Key"
3. Sign up for a free account
4. Copy your API key

### Step 2: Configure Backend

Add your NewsAPI key to `.env` file:

```env
NEWS_API_KEY=your_newsapi_key_here
```

### Step 3: Install Dependencies

Make sure you have these packages (already in package.json):
```bash
cd backend
npm install axios node-cron
```

### Step 4: Initial News Population

You have two options to populate news:

**Option A: Manual API Call**
```bash
# Start your backend server
cd backend
node server.js

# In a new terminal, make a POST request to refresh news
curl -X POST http://localhost:5000/api/news/refresh \
  -H "Authorization: Bearer YOUR_ADMIN_TOKEN"
```

**Option B: Create a Script**
Create `backend/scripts/populateNews.js`:
```javascript
const mongoose = require('mongoose');
const { syncNewsToDatabase } = require('../controllers/newsController');
require('dotenv').config();

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await syncNewsToDatabase();
    console.log('News populated successfully');
    process.exit(0);
  })
  .catch(err => {
    console.error('Error:', err);
    process.exit(1);
  });
```

Run it:
```bash
node backend/scripts/populateNews.js
```

### Step 5: Access the Feature

The news page is accessible at:
- Patients: Navigate to Medical News from patient dashboard
- Doctors: Navigate to Medical News from doctor dashboard

## Features

### 1. **Category Filtering**
- All News
- General Health
- COVID-19
- Research & Studies
- Medical Technology
- Wellness & Fitness
- Diseases & Treatments
- Vaccination Updates

### 2. **Search**
- Search by title, summary, or tags
- Real-time filtering

### 3. **Article View**
- Click any article to view full details in modal
- View original source link
- See publication date, author, source

### 4. **Auto-Refresh**
- News automatically refreshes every 6 hours
- Admin can manually trigger refresh

## Alternative: Use Without External API

If you don't want to use NewsAPI, you can manually add news articles:

### Option 1: Admin Panel
Create news through the admin panel (if implemented)

### Option 2: Direct Database Insert
Create `backend/scripts/addSampleNews.js`:

```javascript
const mongoose = require('mongoose');
const News = require('../models/News');
require('dotenv').config();

const sampleNews = [
  {
    title: "New Breakthrough in Cancer Treatment",
    content: "Scientists have discovered a revolutionary approach to treating cancer...",
    summary: "A new cancer treatment shows promising results in clinical trials",
    category: "research",
    imageUrl: "https://via.placeholder.com/800x400",
    sourceName: "Medical Journal",
    author: "Dr. John Smith",
    publishedDate: new Date(),
    isVerified: true,
    isActive: true
  },
  // Add more sample news...
];

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    await News.insertMany(sampleNews);
    console.log('Sample news added');
    process.exit(0);
  });
```

## Troubleshooting

### Issue: No news showing
**Solution:** 
1. Check if NEWS_API_KEY is set in .env
2. Run the populate script or refresh endpoint
3. Check MongoDB for news documents: `db.news.find()`

### Issue: API rate limit exceeded
**Solution:** 
- Free NewsAPI has 100 requests/day limit
- Reduce refresh frequency in scheduler
- Consider caching strategy

### Issue: Images not loading
**Solution:** 
- Some news sources block external image loading
- Images will gracefully hide if they fail to load
- Consider hosting images locally

## Next Steps

1. **Add Bookmarking** - Let users save favorite articles
2. **Email Notifications** - Send weekly news digest
3. **Social Sharing** - Add share buttons
4. **Comments** - Let users discuss articles
5. **Reading History** - Track what users have read

## API Endpoints Summary

```
GET    /api/news                    - Get all news (public)
GET    /api/news/categories         - Get categories (public)
GET    /api/news/:id                - Get single news (public)
POST   /api/news                    - Create news (admin)
PUT    /api/news/:id                - Update news (admin)
DELETE /api/news/:id                - Delete news (admin)
PATCH  /api/news/:id/verify         - Verify news (admin)
POST   /api/news/refresh            - Refresh from API (admin)
```

## Environment Variables

```env
NEWS_API_KEY=your_newsapi_key_here
MONGODB_URI=your_mongodb_connection_string
```

## Testing

Test the endpoints:
```bash
# Get all news
curl http://localhost:5000/api/news

# Get news by category
curl http://localhost:5000/api/news?category=covid

# Search news
curl http://localhost:5000/api/news?search=vaccine

# Get categories
curl http://localhost:5000/api/news/categories
```
