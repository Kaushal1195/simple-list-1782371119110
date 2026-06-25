const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config(); // Load environment variables

// Database connection string from environment variable
const connectionString = process.env.DATABASE_URL;

// Path to the SQL schema file.
const schemaFilePath = path.join(__dirname, 'database', 'schema.sql');

async function migrate() {
    if (!connectionString) {
        console.error('DATABASE_URL environment variable is not set.');
        process.exit(1);
    }

    const client = new Client({
        connectionString: connectionString,
    });

    try {
        console.log('Attempting to connect to the PostgreSQL database for migration...');
        await client.connect();
        console.log('Successfully connected to the database for migration.');

        console.log(`Reading SQL schema from ${schemaFilePath}...`);
        const schemaSql = fs.readFileSync(schemaFilePath, 'utf8');
        console.log('Schema file read successfully. Executing SQL statements...');

        // Execute the entire schema SQL content
        await client.query(schemaSql);
        console.log('Database schema migrated successfully!');
    } catch (err) {
        console.error('Error during database migration:', err);
        process.exit(1);
    } finally {
        await client.end();
        console.log('Database connection closed.');
    }
}

migrate();
