import dotenv from 'dotenv';
import { seedTestData } from '../src/server/utils/testData';

dotenv.config();

const main = async () => {
  try {
    await seedTestData();
    console.log('シードデータの投入が完了しました');
  } catch (error) {
    console.error('シードデータの投入に失敗しました:', error);
    process.exit(1);
  }
};

main();