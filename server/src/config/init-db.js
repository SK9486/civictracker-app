import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env before importing db.js
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { pool } from './db.js';

const runSchema = async () => {
  try {
    const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
    const sql = fs.readFileSync(schemaPath, 'utf8');
    console.log('Executing database schema...');
    await pool.query(sql);
    console.log('Database schema executed successfully.');
    process.exit(0);
  } catch (err) {
    console.error('Error executing schema:', err);
    process.exit(1);
  }
};

runSchema();
