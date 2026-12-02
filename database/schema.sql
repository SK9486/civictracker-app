-- CivicTrack Database Schema

CREATE TABLE IF NOT EXISTS roles (
  id SERIAL PRIMARY KEY,
  name VARCHAR(50) UNIQUE NOT NULL, -- Citizen, Ward Representative, Department Officer, Department Head, Field Officer, Municipal Commissioner, District Collector, System Administrator
  description TEXT
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_roles (
  user_id INT REFERENCES users(id) ON DELETE CASCADE,
  role_id INT REFERENCES roles(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, role_id)
);

CREATE TABLE IF NOT EXISTS cities (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL
);

CREATE TABLE IF NOT EXISTS zones (
  id SERIAL PRIMARY KEY,
  city_id INT REFERENCES cities(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS wards (
  id SERIAL PRIMARY KEY,
  zone_id INT REFERENCES zones(id) ON DELETE CASCADE,
  ward_number INT NOT NULL,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS localities (
  id SERIAL PRIMARY KEY,
  ward_id INT REFERENCES wards(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS departments (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS complaint_categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE IF NOT EXISTS complaints(
  id SERIAL PRIMARY KEY,
  citizen_id INT REFERENCES users(id) ON DELETE CASCADE,
  category_id INT REFERENCES complaint_categories(id) ON DELETE CASCADE,
  department_id INT REFERENCES departments(id),
  title VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  visibility VARCHAR(20) NOT NULL CHECK(visibility IN ('public','private')),
  status VARCHAR(50) NOT NULL DEFAULT 'Submitted' CHECK(status IN ('Submitted', 'Under Review', 'Assigned', 'In Progress', 'Resolved – Awaiting Citizen Verification', 'Verified Resolved', 'Reopened', 'Rejected')),
  ward_id INT REFERENCES wards(id) ON DELETE CASCADE,
  locality_id INT REFERENCES localities(id) ON DELETE CASCADE,
  submission_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  original_deadline TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS complaint_activities (
  id SERIAL PRIMARY KEY,
  complaint_id INT REFERENCES complaints(id) ON DELETE CASCADE,
  actor_id INT REFERENCES users(id) ON DELETE CASCADE,
  action VARCHAR(255) NOT NULL,
  notes TEXT,
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS citizen_reviews (
  id SERIAL PRIMARY KEY,
  complaint_id INT REFERENCES complaints(id) ON DELETE CASCADE,
  citizen_id INT REFERENCES users(id) ON DELETE CASCADE,
  rating INT CHECK (rating BETWEEN 1 AND 5),
  comment TEXT,
  verified_status VARCHAR(50) NOT NULL CHECK (verified_status IN ('Verified Resolved', 'Reopened')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS complaint_assignments (
  id SERIAL PRIMARY KEY,
  complaint_id INT REFERENCES complaints(id) ON DELETE CASCADE,
  department_id INT REFERENCES departments(id) ON DELETE CASCADE,
  assigned_user_id INT REFERENCES users(id),
  assigning_user_id INT REFERENCES users(id),
  assignment_timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
  end_timestamp TIMESTAMP WITH TIME ZONE,
  reassignment_reason TEXT
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_active_complaint_assignment 
ON complaint_assignments (complaint_id) 
WHERE end_timestamp IS NULL;