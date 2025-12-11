const News = require('../models/News');
const axios = require('axios');

// NewsAPI configuration (you can use a free API key from newsapi.org)
const NEWS_API_KEY = process.env.NEWS_API_KEY || 'your_newsapi_key_here';
const NEWS_API_URL = 'https://newsapi.org/v2/everything';

// Trusted medical news sources for better quality
const MEDICAL_SOURCES = [
  'medical-news-today',
  'the-verge',  // For health tech
  'wired',      // For medical technology
  'bbc-news',
  'cnn',
  'reuters'
].join(',');

// Medical keywords to filter out non-medical content
const MEDICAL_KEYWORDS = [
  'health', 'medical', 'disease', 'treatment', 'vaccine', 'doctor',
  'hospital', 'patient', 'diagnosis', 'therapy', 'healthcare',
  'wellness', 'medicine', 'clinical', 'pharmaceutical', 'surgery'
];

// Check if article is medical-related
const isMedicalArticle = (article) => {
  const text = `${article.title} ${article.description}`.toLowerCase();
  
  // Must contain at least one medical keyword
  const hasMedicalKeyword = MEDICAL_KEYWORDS.some(keyword => text.includes(keyword));
  
  // Filter out non-medical topics
  const nonMedicalKeywords = ['sports', 'politics', 'entertainment', 'celebrity', 
    'movie', 'music', 'fashion', 'business deal', 'stock market', 'election'];
  const hasNonMedical = nonMedicalKeywords.some(keyword => text.includes(keyword));
  
  return hasMedicalKeyword && !hasNonMedical;
};

// Fetch news from external API
const fetchExternalNews = async (category = 'general', page = 1) => {
  try {
    // Determine search query based on category - more specific medical queries
    let query = '';
    if (category === 'general') {
      query = '(medical OR health OR healthcare OR medicine) AND (breakthrough OR discovery OR treatment OR research)';
    } else {
      const categoryQueries = {
        covid: '(COVID-19 OR coronavirus OR pandemic) AND (vaccine OR treatment OR cases OR health)',
        research: '(medical research OR clinical trial OR study) AND (breakthrough OR discovery OR findings)',
        technology: '(medical technology OR health tech OR telemedicine OR AI healthcare OR digital health)',
        wellness: '(wellness OR mental health OR nutrition OR fitness) AND (health OR medical)',
        disease: '(disease OR illness OR condition) AND (treatment OR cure OR diagnosis OR symptoms)',
        vaccination: '(vaccine OR vaccination OR immunization) AND (health OR medical OR WHO OR FDA)'
      };
      query = categoryQueries[category] || query;
    }

    const response = await axios.get(NEWS_API_URL, {
      params: {
        q: query,
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 30, // Fetch more to filter better
        page: page,
        apiKey: NEWS_API_KEY
      }
    });

    // Filter to only medical articles
    const articles = response.data.articles || [];
    const medicalArticles = articles.filter(isMedicalArticle);
    
    console.log(`Fetched ${articles.length} articles for ${category}, ${medicalArticles.length} are medical-related`);
    
    return medicalArticles;
  } catch (error) {
    console.error('Error fetching external news:', error.message);
    return [];
  }
};

// Sync external news to database
const syncNewsToDatabase = async () => {
  try {
    console.log('🔄 Starting medical news sync...');
    const categories = ['general', 'covid', 'research', 'technology', 'wellness', 'disease', 'vaccination'];
    
    let totalAdded = 0;
    
    for (const category of categories) {
      console.log(`\n📰 Fetching ${category} news...`);
      const articles = await fetchExternalNews(category, 1);
      
      let addedInCategory = 0;
      
      // Store top 5-7 medical articles from each category
      for (const article of articles.slice(0, 7)) {
        // Additional validation for quality
        if (!article.title || !article.description || article.title.length < 20) {
          continue; // Skip low-quality articles
        }
        
        // Check if article already exists
        const exists = await News.findOne({ sourceUrl: article.url });
        if (!exists) {
          await News.create({
            title: article.title,
            content: article.content || article.description,
            summary: article.description,
            category: category,
            imageUrl: article.urlToImage,
            sourceUrl: article.url,
            sourceName: article.source?.name,
            author: article.author,
            publishedDate: article.publishedAt || new Date(),
            isVerified: true,
            isActive: true
          });
          addedInCategory++;
          totalAdded++;
        }
      }
      
      console.log(`   ✅ Added ${addedInCategory} new medical articles`);
    }
    
    console.log(`\n🎉 Sync complete! Added ${totalAdded} new medical articles total`);
    return true;
  } catch (error) {
    console.error('Error syncing news:', error);
    return false;
  }
};

// Get all news with filtering and pagination
exports.getAllNews = async (req, res) => {
  try {
    const { 
      category, 
      search, 
      page = 1, 
      limit = 10,
      sortBy = 'publishedDate',
      sortOrder = 'desc'
    } = req.query;

    // Build query
    const query = { isActive: true };
    
    if (category && category !== 'all') {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { summary: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    // Calculate pagination
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const sort = { [sortBy]: sortOrder === 'desc' ? -1 : 1 };

    // Fetch news
    const news = await News.find(query)
      .sort(sort)
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    // Get total count
    const total = await News.countDocuments(query);

    res.status(200).json({
      success: true,
      data: news,
      pagination: {
        currentPage: parseInt(page),
        totalPages: Math.ceil(total / parseInt(limit)),
        totalItems: total,
        itemsPerPage: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Get all news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news'
    });
  }
};

// Get single news by ID
exports.getNewsById = async (req, res) => {
  try {
    const { id } = req.params;
    
    const news = await News.findById(id);
    
    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News article not found'
      });
    }

    // Increment view count
    news.viewCount += 1;
    await news.save();

    res.status(200).json({
      success: true,
      data: news
    });
  } catch (error) {
    console.error('Get news by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch news article'
    });
  }
};

// Create news (Admin only)
exports.createNews = async (req, res) => {
  try {
    const {
      title,
      content,
      summary,
      category,
      imageUrl,
      sourceUrl,
      sourceName,
      author,
      tags
    } = req.body;

    const news = await News.create({
      title,
      content,
      summary,
      category,
      imageUrl,
      sourceUrl,
      sourceName,
      author,
      tags,
      addedBy: req.user._id,
      isVerified: true,
      isActive: true
    });

    res.status(201).json({
      success: true,
      data: news,
      message: 'News article created successfully'
    });
  } catch (error) {
    console.error('Create news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create news article'
    });
  }
};

// Update news (Admin only)
exports.updateNews = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const news = await News.findByIdAndUpdate(
      id,
      updateData,
      { new: true, runValidators: true }
    );

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News article not found'
      });
    }

    res.status(200).json({
      success: true,
      data: news,
      message: 'News article updated successfully'
    });
  } catch (error) {
    console.error('Update news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update news article'
    });
  }
};

// Delete news (Admin only)
exports.deleteNews = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findByIdAndUpdate(
      id,
      { isActive: false },
      { new: true }
    );

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News article not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'News article deleted successfully'
    });
  } catch (error) {
    console.error('Delete news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete news article'
    });
  }
};

// Verify news (Admin only)
exports.verifyNews = async (req, res) => {
  try {
    const { id } = req.params;

    const news = await News.findByIdAndUpdate(
      id,
      { isVerified: true },
      { new: true }
    );

    if (!news) {
      return res.status(404).json({
        success: false,
        message: 'News article not found'
      });
    }

    res.status(200).json({
      success: true,
      data: news,
      message: 'News article verified successfully'
    });
  } catch (error) {
    console.error('Verify news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to verify news article'
    });
  }
};

// Refresh news from external API
exports.refreshNews = async (req, res) => {
  try {
    await syncNewsToDatabase();
    
    res.status(200).json({
      success: true,
      message: 'News refreshed successfully'
    });
  } catch (error) {
    console.error('Refresh news error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to refresh news'
    });
  }
};

// Get news categories with counts
exports.getNewsCategories = async (req, res) => {
  try {
    const categories = await News.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: categories
    });
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch categories'
    });
  }
};

// Export sync function for scheduled tasks
module.exports.syncNewsToDatabase = syncNewsToDatabase;
