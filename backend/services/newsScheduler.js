const cron = require('node-cron');
const { syncNewsToDatabase } = require('../controllers/newsController');

// Schedule news refresh every 6 hours
const scheduleNewsRefresh = () => {
  // Run at 00:00, 06:00, 12:00, and 18:00 every day
  cron.schedule('0 */6 * * *', async () => {
    console.log('Starting scheduled news refresh...');
    try {
      await syncNewsToDatabase();
      console.log('Scheduled news refresh completed successfully');
    } catch (error) {
      console.error('Scheduled news refresh failed:', error);
    }
  });

  console.log('News refresh scheduler initialized - will run every 6 hours');
};

module.exports = { scheduleNewsRefresh };
