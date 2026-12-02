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
    const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

    const schemaSql = fs.readFileSync(schemaPath, 'utf8');
    const seedSql = fs.readFileSync(seedPath, 'utf8');

    console.log('Executing database schema...');
    await pool.query(schemaSql);
    console.log('Database schema executed successfully.');

    console.log('Executing database seed...');
    await pool.query(seedSql);
    console.log('Database seed executed successfully.');

    process.exit(0);
  } catch (err) {
    console.error('Error executing schema/seed:', err);
    process.exit(1);
  }
};

runSchema();
