import { startRecommendationWorker } from '../services/recommendationWorker.js';
import { connectDatabase } from '../config/database.js';

(async () => {
  try {
    await connectDatabase();
    await startRecommendationWorker();
    // eslint-disable-next-line no-console
    console.log('Recommendation worker running');
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to start recommendation worker', error);
    process.exit(1);
  }
})();
