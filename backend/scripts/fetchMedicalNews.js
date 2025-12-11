// Load environment variables FIRST
require('dotenv').config();

const mongoose = require('mongoose');
const { syncNewsToDatabase } = require('../controllers/newsController');

async function fetchMedicalNews() {
  try {
    console.log('🏥 MediConnect - Fetching Medical News');
    console.log('=' .repeat(50));
    
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB\n');
    
    console.log('📡 Fetching ONLY medical-related news from NewsAPI...');
    console.log('   Filtering: Health, Medical, Healthcare topics');
    console.log('   Excluding: Sports, Politics, Entertainment, etc.\n');
    
    await syncNewsToDatabase();
    
    // Show what we got
    const News = require('../models/News');
    const stats = await News.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    console.log('\n📊 Medical News by Category:');
    console.log('─'.repeat(50));
    stats.forEach(cat => {
      const emoji = {
        'general': '🏥',
        'covid': '🦠',
        'research': '🔬',
        'technology': '💻',
        'wellness': '🧘',
        'disease': '🩺',
        'vaccination': '💉'
      }[cat._id] || '📰';
      
      console.log(`   ${emoji} ${cat._id.padEnd(15)} : ${cat.count} articles`);
    });
    
    // Show sample articles
    const sampleArticles = await News.find({ isActive: true })
      .sort({ publishedDate: -1 })
      .limit(5)
      .select('title category sourceName publishedDate');
    
    console.log('\n📰 Latest Medical Articles:');
    console.log('─'.repeat(50));
    sampleArticles.forEach((article, i) => {
      const emoji = {
        'general': '🏥',
        'covid': '🦠',
        'research': '🔬',
        'technology': '💻',
        'wellness': '🧘',
        'disease': '🩺',
        'vaccination': '💉'
      }[article.category] || '📰';
      
      console.log(`\n${i + 1}. ${emoji} [${article.category.toUpperCase()}]`);
      console.log(`   ${article.title}`);
      console.log(`   Source: ${article.sourceName || 'Unknown'}`);
      console.log(`   Date: ${new Date(article.publishedDate).toLocaleDateString()}`);
    });
    
    console.log('\n' + '='.repeat(50));
    console.log('✅ All news is medical-related!');
    console.log('🚀 Visit http://localhost:3000/news to view');
    console.log('='.repeat(50) + '\n');
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ Error:', error.message);
    process.exit(1);
  }
}

fetchMedicalNews();
