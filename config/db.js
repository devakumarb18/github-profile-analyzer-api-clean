const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'github_analyzer',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

const initializeDatabase = async () => {
    try {
        // Create a temporary connection without database selected to create the database if it doesn't exist
        const initConnection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASSWORD || ''
        });
        
        await initConnection.query(`CREATE DATABASE IF NOT EXISTS \`${process.env.DB_NAME || 'github_analyzer'}\``);
        await initConnection.end();

        // Now run the table creation query using the pool
        const schemaPath = path.join(__dirname, '../schema.sql');
        const schema = fs.readFileSync(schemaPath, 'utf8');
        
        // Extract just the CREATE TABLE query to avoid multiple statement issues if multiple statements are disabled
        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS profiles (
                id INT AUTO_INCREMENT PRIMARY KEY,
                username VARCHAR(255) NOT NULL UNIQUE,
                name VARCHAR(255),
                bio TEXT,
                followers INT DEFAULT 0,
                following INT DEFAULT 0,
                public_repos INT DEFAULT 0,
                avatar_url VARCHAR(255),
                github_profile_url VARCHAR(255),
                account_created_at DATETIME,
                total_stars INT DEFAULT 0,
                most_used_language VARCHAR(100),
                profile_score INT DEFAULT 0,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
            )
        `;
        await pool.query(createTableQuery);
        console.log('Database and tables initialized successfully.');
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1); // Exit process with failure
    }
};

module.exports = {
    pool,
    initializeDatabase
};
