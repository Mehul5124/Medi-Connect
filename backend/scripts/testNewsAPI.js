const axios = require('axios');
require('dotenv').config();

// Test NewsAPI connection
async function testNewsAPI() {
  console.log('\n🔍 Testing NewsAPI Connection...\n');
  
  const apiKey = process.env.NEWS_API_KEY;
  
  if (!apiKey || apiKey === 'your_newsapi_key_here') {
    console.log('❌ ERROR: NEWS_API_KEY not set in .env file');
    console.log('\n📝 To fix:');
    console.log('1. Go to https://newsapi.org/');
    console.log('2. Sign up and get your free API key');
    console.log('3. Add to .env file: NEWS_API_KEY=your_actual_key\n');
    return;
  }
  
  console.log('✅ API Key found:', apiKey.substring(0, 8) + '...' + apiKey.substring(apiKey.length - 4));
  console.log('\n📡 Making test request to NewsAPI...\n');
  
  try {
    const response = await axios.get('https://newsapi.org/v2/everything', {
      params: {
        q: 'medical OR health',
        language: 'en',
        sortBy: 'publishedAt',
        pageSize: 5,
        apiKey: apiKey
      }
    });
    
    console.log('✅ SUCCESS! NewsAPI is working!\n');
    console.log('📊 Response Details:');
    console.log('   - Status:', response.data.status);
    console.log('   - Total Results:', response.data.totalResults);
    console.log('   - Articles Returned:', response.data.articles.length);
    
    if (response.data.articles.length > 0) {
      console.log('\n📰 Sample Articles:\n');
      response.data.articles.slice(0, 3).forEach((article, index) => {
        console.log(`${index + 1}. ${article.title}`);
        console.log(`   Source: ${article.source.name}`);
        console.log(`   Published: ${new Date(article.publishedAt).toLocaleString()}\n`);
      });
    }
    
    console.log('✅ Your NewsAPI setup is perfect!');
    console.log('🚀 Restart your backend server to start fetching news automatically.\n');
    
  } catch (error) {
    console.log('❌ ERROR: Failed to connect to NewsAPI\n');
    
    if (error.response) {
      console.log('📋 Error Details:');
      console.log('   - Status Code:', error.response.status);
      console.log('   - Message:', error.response.data.message);
      
      if (error.response.status === 401) {
        console.log('\n💡 Solution: Your API key is invalid');
        console.log('   1. Check for typos in .env file');
        console.log('   2. Verify you copied the full key');
        console.log('   3. Confirm email is verified on newsapi.org\n');
      } else if (error.response.status === 429) {
        console.log('\n💡 Solution: Rate limit exceeded');
        console.log('   - Free plan: 100 requests/day');
        console.log('   - Wait until midnight for reset\n');
      }
    } else {
      console.log('   Error:', error.message);
    }
  }
}

testNewsAPI();
