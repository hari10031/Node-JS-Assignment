import mysql2 from 'mysql2/promise';
import 'dotenv/config';

const pool = mysql2.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'school_management',
  port: parseInt(process.env.DB_PORT) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// Verify connection and ensure schema on startup
async function connectDB() {
  try {
    const conn = await pool.getConnection();
    console.log("Connected to MySQL database");

    await conn.execute(`
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        address VARCHAR(500) NOT NULL,
        latitude FLOAT NOT NULL,
        longitude FLOAT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    console.log("schools table ready");
    conn.release();
  } catch (err) {
    console.error("Database connection failed:", err.message);
  }
}

connectDB();

export default pool;
