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
