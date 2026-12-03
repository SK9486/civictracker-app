import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env before importing the shared pool.
dotenv.config({ path: path.resolve(__dirname, '../.env') });

import { pool } from './db.js';

const DROP_TABLES = `
  DROP TABLE IF EXISTS complaint_activities CASCADE;
  DROP TABLE IF EXISTS citizen_reviews CASCADE;
  DROP TABLE IF EXISTS complaint_assignments CASCADE;
  DROP TABLE IF EXISTS complaints CASCADE;
  DROP TABLE IF EXISTS localities CASCADE;
  DROP TABLE IF EXISTS wards CASCADE;
  DROP TABLE IF EXISTS zones CASCADE;
  DROP TABLE IF EXISTS cities CASCADE;
  DROP TABLE IF EXISTS complaint_categories CASCADE;
  DROP TABLE IF EXISTS departments CASCADE;
  DROP TABLE IF EXISTS user_roles CASCADE;
  DROP TABLE IF EXISTS users CASCADE;
  DROP TABLE IF EXISTS roles CASCADE;
`;

const resetDatabase = async () => {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');

  const schemaSql = fs.readFileSync(schemaPath, 'utf8');
  const seedSql = fs.readFileSync(seedPath, 'utf8');

  const client = await pool.connect();

  try {
    console.log('Dropping existing CivicTrack tables...');
    await client.query('BEGIN');
    await client.query(DROP_TABLES);

    console.log('Recreating schema...');
    await client.query(schemaSql);

    console.log('Loading realistic seed data...');
    await client.query(seedSql);

    await client.query('COMMIT');
    console.log('Database reset complete. Realistic seed data loaded.');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Database reset failed:', err);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
};

resetDatabase();
