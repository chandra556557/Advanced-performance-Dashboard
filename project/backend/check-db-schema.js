import { sequelize } from './src/database/database.js';

const checkSchema = async () => {
  try {
    // Check if ai_anomalies table exists and its structure
    const [results] = await sequelize.query(`
      SELECT column_name, data_type, is_nullable, column_default
      FROM information_schema.columns 
      WHERE table_name = 'ai_anomalies' 
      ORDER BY ordinal_position;
    `);
    
    console.log('ai_anomalies table structure:');
    console.log(results);
    
    // Check enum constraints
    const [enumResults] = await sequelize.query(`
      SELECT conname, consrc 
      FROM pg_constraint 
      WHERE conrelid = 'ai_anomalies'::regclass 
      AND contype = 'c';
    `);
    
    console.log('\nConstraints on ai_anomalies:');
    console.log(enumResults);
    
  } catch (error) {
    console.error('Error checking schema:', error.message);
  } finally {
    await sequelize.close();
  }
};

checkSchema();