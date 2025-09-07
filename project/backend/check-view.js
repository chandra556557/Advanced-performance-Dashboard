import { sequelize } from './src/database/database.js';

const checkView = async () => {
  try {
    // Check if analysis_summary view exists
    const [viewResults] = await sequelize.query(`
      SELECT column_name, data_type 
      FROM information_schema.columns 
      WHERE table_name = 'analysis_summary' 
      ORDER BY ordinal_position;
    `);
    
    console.log('analysis_summary view columns:');
    console.log(viewResults);
    
    // Try to query the view
    const [queryResults] = await sequelize.query(`
      SELECT * FROM analysis_summary LIMIT 1;
    `);
    
    console.log('\nSample data from analysis_summary:');
    console.log(queryResults);
    
  } catch (error) {
    console.error('Error checking view:', error.message);
  } finally {
    await sequelize.close();
  }
};

checkView();