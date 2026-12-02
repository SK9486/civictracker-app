-- CivicTrack Seed Data

INSERT INTO roles (id, name, description) VALUES
(1, 'Citizen', 'Standard citizen account for reporting and tracking complaints'),
(2, 'Ward Representative', 'Elected ward representative reviewing local complaints'),
(3, 'Department Officer', 'Officer handling investigations and resolutions'),
(4, 'System Administrator', 'Administrator managing system settings and users')
ON CONFLICT (id) DO NOTHING;

INSERT INTO departments (id, name, description) VALUES
(1, 'Water Supply Department', 'Manages water pipeline leaks, supply issues and water quality'),
(2, 'Road & Infrastructure', 'Manages roads, potholes, sidewalks and public property'),
(3, 'Sanitation', 'Manages garbage collection, public cleanliness and drainage'),
(4, 'Electricity Department', 'Manages streetlights, power lines and electrical hazards')
ON CONFLICT (id) DO NOTHING;

INSERT INTO complaint_categories (id, name, description) VALUES
(1, 'Water Leakage', 'Water pipe bursts, leaks and contamination'),
(2, 'Pothole & Road Damage', 'Damaged roads, potholes and missing manhole covers'),
(3, 'Streetlight Not Working', 'Faulty or unlit streetlights'),
(4, 'Garbage Accumulation', 'Uncollected garbage and waste management issues')
ON CONFLICT (id) DO NOTHING;

INSERT INTO cities (id, name) VALUES (1, 'Civitas City') ON CONFLICT (id) DO NOTHING;

INSERT INTO zones (id, city_id, name) VALUES (1, 1, 'North Zone') ON CONFLICT (id) DO NOTHING;

INSERT INTO wards (id, zone_id, ward_number, name) VALUES (1, 1, 1, 'Ward 1 - Civil Lines') ON CONFLICT (id) DO NOTHING;

INSERT INTO localities (id, ward_id, name) VALUES (1, 1, 'Park Street Area') ON CONFLICT (id) DO NOTHING;

-- Seed Test Official Accounts (Password: password123 for both, sk@gmail.com password: 12345678)
INSERT INTO users (id, username, email, password_hash) VALUES
(901, 'WardRepAlex', 'ward.rep@civictrack.com', '$2b$10$rK2qL9v8.hQx3zJ5wF7v1.e4s6d8f0g2h4j6k8l0z2x4c6v8b0n2m'),
(902, 'DeptOfficerSam', 'dept.officer@civictrack.com', '$2b$10$rK2qL9v8.hQx3zJ5wF7v1.e4s6d8f0g2h4j6k8l0z2x4c6v8b0n2m'),
(903, 'DeptOfficerSK', 'sk@gmail.com', '$2b$10$6FrQ3TbZ.zQJHYFqcjSB/.FEk/IGz96cyoUix6Vyo.ijGg9kT3C2m')
ON CONFLICT (id) DO NOTHING;

INSERT INTO user_roles (user_id, role_id) VALUES
(901, 2), -- Ward Representative
(902, 3), -- Department Officer
(903, 3)  -- Department Officer (SK)
ON CONFLICT DO NOTHING;
