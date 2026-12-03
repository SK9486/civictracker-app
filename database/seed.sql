-- CivicTrack realistic seed data
-- Demo password for every seeded account below: password123
-- (Exception: sk@gmail.com keeps its existing password: 12345678)
--
-- This file intentionally clears the operational tables first so it can be
-- used as a full reset. Schema is created by schema.sql / init-db.js.

TRUNCATE TABLE
  complaint_activities,
  citizen_reviews,
  complaint_assignments,
  complaints,
  localities,
  wards,
  zones,
  cities,
  complaint_categories,
  departments,
  user_roles,
  users,
  roles
RESTART IDENTITY CASCADE;

-- ---------------------------------------------------------------------------
-- Roles
-- ---------------------------------------------------------------------------
INSERT INTO roles (id, name, description) VALUES
  (1, 'Citizen', 'Standard citizen account for reporting and tracking complaints'),
  (2, 'Ward Representative', 'Elected ward representative reviewing local complaints'),
  (3, 'Department Officer', 'Officer handling investigations and resolutions'),
  (4, 'Department Head', 'Head of a municipal department overseeing officers'),
  (5, 'Field Officer', 'Field staff carrying out on-site inspections and work'),
  (6, 'Municipal Commissioner', 'Senior municipal administrator'),
  (7, 'District Collector', 'District-level oversight authority'),
  (8, 'System Administrator', 'Administrator managing system settings and users');

-- ---------------------------------------------------------------------------
-- Departments
-- ---------------------------------------------------------------------------
INSERT INTO departments (id, name, description) VALUES
  (1, 'Water Supply Department', 'Manages water pipeline leaks, supply issues and water quality'),
  (2, 'Road & Infrastructure', 'Manages roads, potholes, sidewalks and public property'),
  (3, 'Sanitation', 'Manages garbage collection, public cleanliness and drainage'),
  (4, 'Electricity Department', 'Manages streetlights, power lines and electrical hazards'),
  (5, 'Parks & Horticulture', 'Maintains public parks, gardens and playgrounds'),
  (6, 'Public Health', 'Handles public health hazards, vector control and food safety'),
  (7, 'Drainage & Sewerage', 'Maintains storm drains, sewers and wastewater systems'),
  (8, 'Traffic & Transport', 'Manages traffic signals, road safety and transport infrastructure');

-- ---------------------------------------------------------------------------
-- Complaint categories
-- ---------------------------------------------------------------------------
INSERT INTO complaint_categories (id, name, description) VALUES
  (1, 'Water Leakage', 'Water pipe bursts, leaks and contamination'),
  (2, 'Pothole & Road Damage', 'Damaged roads, potholes and missing manhole covers'),
  (3, 'Streetlight Not Working', 'Faulty or unlit streetlights'),
  (4, 'Garbage Accumulation', 'Uncollected garbage and waste management issues'),
  (5, 'Park Maintenance', 'Broken equipment, overgrowth and park upkeep'),
  (6, 'Public Health Hazard', 'Mosquito breeding, dumping and sanitation hazards'),
  (7, 'Drainage Blockage', 'Blocked drains, sewage overflow and water logging'),
  (8, 'Traffic Signal Fault', 'Faulty traffic and pedestrian signals');

-- ---------------------------------------------------------------------------
-- City structure
-- ---------------------------------------------------------------------------
INSERT INTO cities (id, name) VALUES (1, 'Civitas City');

INSERT INTO zones (id, city_id, name) VALUES
  (1, 1, 'North Zone'),
  (2, 1, 'South Zone'),
  (3, 1, 'East Zone'),
  (4, 1, 'West Zone'),
  (5, 1, 'Central Zone');

INSERT INTO wards (id, zone_id, ward_number, name) VALUES
  (1, 1, 1, 'Ward 1 - Civil Lines'),
  (2, 1, 2, 'Ward 2 - Green Park'),
  (3, 1, 3, 'Ward 3 - Riverside'),
  (4, 2, 4, 'Ward 4 - Old Town'),
  (5, 2, 5, 'Ward 5 - Industrial Area'),
  (6, 3, 6, 'Ward 6 - Lakeview'),
  (7, 3, 7, 'Ward 7 - Sunrise Colony'),
  (8, 4, 8, 'Ward 8 - Hill Road'),
  (9, 4, 9, 'Ward 9 - Market Square'),
  (10, 5, 10, 'Ward 10 - Downtown'),
  (11, 5, 11, 'Ward 11 - University District'),
  (12, 5, 12, 'Ward 12 - Garden Estate');

INSERT INTO localities (id, ward_id, name) VALUES
  (1, 1, 'Park Street Area'),
  (2, 1, 'Civil Lines Market'),
  (3, 1, 'Rose Avenue'),
  (4, 2, 'Green Park East'),
  (5, 2, 'Green Park West'),
  (6, 3, 'Riverside Colony'),
  (7, 3, 'Boat Club Road'),
  (8, 4, 'Old Town Bazaar'),
  (9, 4, 'Fort Road'),
  (10, 5, 'Industrial Estate'),
  (11, 5, 'Factory Lane'),
  (12, 6, 'Lakeview Enclave'),
  (13, 6, 'Lake Road'),
  (14, 7, 'Sunrise Colony A'),
  (15, 7, 'Sunrise Colony B'),
  (16, 8, 'Hill Road'),
  (17, 8, 'Cedar Heights'),
  (18, 9, 'Market Square'),
  (19, 9, 'Clock Tower Lane'),
  (20, 10, 'Downtown Core'),
  (21, 10, 'City Hall Area'),
  (22, 11, 'University District'),
  (23, 11, 'Scholar Street'),
  (24, 12, 'Garden Estate'),
  (25, 12, 'Orchid Lane');

-- ---------------------------------------------------------------------------
-- Users (all demo accounts use password123 unless noted)
-- ---------------------------------------------------------------------------
INSERT INTO users (id, username, email, password_hash) VALUES
  -- Citizens
  (101, 'AaravSharma', 'aarav.sharma@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (102, 'PriyaNair', 'priya.nair@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (103, 'RohanMehta', 'rohan.mehta@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (104, 'AnanyaIyer', 'ananya.iyer@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (105, 'VikramSingh', 'vikram.singh@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (106, 'SnehaPatel', 'sneha.patel@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (107, 'ArjunReddy', 'arjun.reddy@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (108, 'KavyaMenon', 'kavya.menon@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (109, 'RahulVerma', 'rahul.verma@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (110, 'MeeraJoshi', 'meera.joshi@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (111, 'KarthikRao', 'karthik.rao@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (112, 'DivyaKapoor', 'divya.kapoor@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (113, 'AdityaGupta', 'aditya.gupta@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (114, 'NishaBose', 'nisha.bose@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (115, 'SameerKhan', 'sameer.khan@example.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  -- Officials and administrators
  (201, 'WardRepNorth', 'ward.rep.north@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (202, 'WardRepSouth', 'ward.rep.south@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (203, 'WardRepEast', 'ward.rep.east@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (204, 'WardRepWest', 'ward.rep.west@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (205, 'WardRepCentral', 'ward.rep.central@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (206, 'DeptOfficerWater', 'dept.officer.water@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (207, 'DeptOfficerRoad', 'dept.officer.road@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (208, 'DeptOfficerSanitation', 'dept.officer.sanitation@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (209, 'DeptOfficerElectricity', 'dept.officer.electricity@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (210, 'DeptHeadWater', 'dept.head.water@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (211, 'DeptHeadInfra', 'dept.head.infra@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (212, 'FieldOfficerParks', 'field.officer.parks@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (213, 'Commissioner', 'commissioner@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (214, 'Collector', 'collector@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (215, 'SysAdmin', 'admin@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  -- Preserved demo accounts from the original seed
  (216, 'DeptOfficerSK', 'sk@gmail.com', '$2b$10$6FrQ3TbZ.zQJHYFqcjSB/.FEk/IGz96cyoUix6Vyo.ijGg9kT3C2m'),
  (217, 'WardRepDemo', 'ward.rep@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK'),
  (218, 'DeptOfficerDemo', 'dept.officer@civictrack.com', '$2b$10$njbC8Sq1cczXg.2K.SzvO.VtV5svAWCQ037jvLNI/khralQzGwTCK');

INSERT INTO user_roles (user_id, role_id) VALUES
  (101, 1), (102, 1), (103, 1), (104, 1), (105, 1),
  (106, 1), (107, 1), (108, 1), (109, 1), (110, 1),
  (111, 1), (112, 1), (113, 1), (114, 1), (115, 1),
  (201, 2), (202, 2), (203, 2), (204, 2), (205, 2),
  (206, 3), (207, 3), (208, 3), (209, 3),
  (210, 4), (211, 4),
  (212, 5),
  (213, 6),
  (214, 7),
  (215, 8),
  (216, 3),
  (217, 2),
  (218, 3);

-- ---------------------------------------------------------------------------
-- Complaints
-- ---------------------------------------------------------------------------
INSERT INTO complaints
  (id, citizen_id, category_id, department_id, title, description, visibility, status, ward_id, locality_id, submission_timestamp)
VALUES
  (1001, 101, 1, 1, 'Burst water main flooding Park Street', 'A major water pipeline burst near the Park Street junction. Water has been flooding the road since last night and is entering nearby shops.', 'public', 'Verified Resolved', 1, 1, NOW() - INTERVAL '28 days 3 hours'),
  (1002, 102, 2, 2, 'Deep pothole near Green Park East gate', 'A large pothole has formed at the entrance of Green Park East. Two-wheelers are swerving dangerously to avoid it.', 'public', 'Verified Resolved', 2, 4, NOW() - INTERVAL '25 days'),
  (1003, 103, 3, 4, 'Three streetlights dark on Boat Club Road', 'Three consecutive streetlights are not working along Boat Club Road, leaving the stretch very dark after sunset.', 'public', 'Resolved – Awaiting Citizen Verification', 3, 7, NOW() - INTERVAL '2 days 4 hours'),
  (1004, 104, 4, 3, 'Garbage not collected for four days in Old Town Bazaar', 'Household waste has not been collected since Monday. Bins are overflowing and the smell is becoming unbearable.', 'public', 'In Progress', 4, 8, NOW() - INTERVAL '3 days 6 hours'),
  (1005, 105, 7, 7, 'Sewage overflow near Industrial Estate', 'Sewage is overflowing from a manhole near the Industrial Estate gate and flowing onto the footpath.', 'public', 'Under Review', 5, 10, NOW() - INTERVAL '1 day 5 hours'),
  (1006, 106, 5, 5, 'Broken swings in Lakeview children park', 'Two swings in the children park are broken and have sharp edges. Children are still playing on them.', 'public', 'Assigned', 6, 12, NOW() - INTERVAL '4 days'),
  (1007, 107, 8, 8, 'Traffic signal stuck on red at Sunrise junction', 'The traffic signal at the Sunrise Colony junction has been stuck on red for over an hour, causing a long queue.', 'public', 'Submitted', 7, 14, NOW() - INTERVAL '6 hours'),
  (1008, 108, 6, 6, 'Stagnant water breeding mosquitoes on Hill Road', 'Water has been stagnant in an open plot on Hill Road for two weeks. Mosquitoes are breeding heavily.', 'public', 'In Progress', 8, 16, NOW() - INTERVAL '5 days'),
  (1009, 109, 1, 1, 'Low water pressure in Market Square', 'Residents in Market Square receive very low water pressure in the mornings, making it hard to fill tanks.', 'public', 'Verified Resolved', 9, 18, NOW() - INTERVAL '40 days'),
  (1010, 110, 2, 2, 'Cracked pavement outside City Hall', 'The pavement outside City Hall has cracked and lifted, creating a tripping hazard for pedestrians.', 'public', 'Reopened', 10, 20, NOW() - INTERVAL '12 days'),
  (1011, 111, 4, 3, 'Overflowing bins near University District', 'Public bins near the University District bus stop have been overflowing for several days.', 'public', 'Verified Resolved', 11, 22, NOW() - INTERVAL '35 days'),
  (1012, 112, 3, 4, 'Streetlight flickering on Orchid Lane', 'The streetlight outside house number 14 on Orchid Lane flickers constantly at night.', 'public', 'Resolved – Awaiting Citizen Verification', 12, 25, NOW() - INTERVAL '2 days 2 hours'),
  (1013, 113, 7, 7, 'Blocked storm drain on Civil Lines Market', 'A storm drain on Civil Lines Market is blocked with leaves and plastic, causing water logging after rain.', 'public', 'Under Review', 1, 2, NOW() - INTERVAL '2 days 8 hours'),
  (1014, 114, 6, 6, 'Food waste dumping behind Green Park West', 'Restaurant food waste is being dumped in the open behind Green Park West, attracting stray animals.', 'public', 'In Progress', 2, 5, NOW() - INTERVAL '7 days'),
  (1015, 115, 8, 8, 'Pedestrian signal not working at Boat Club crossing', 'The pedestrian crossing signal at Boat Club Road is not working, making it unsafe to cross.', 'public', 'Assigned', 3, 7, NOW() - INTERVAL '3 days'),
  (1016, 101, 2, 2, 'Large pothole on Fort Road', 'A large pothole near the Fort Road bus stop has damaged several vehicles this week.', 'public', 'Verified Resolved', 4, 9, NOW() - INTERVAL '50 days'),
  (1017, 102, 1, 1, 'Water tanker not arriving in Factory Lane', 'The scheduled water tanker has not arrived in Factory Lane for three days, leaving families without supply.', 'private', 'Rejected', 5, 11, NOW() - INTERVAL '9 days'),
  (1018, 103, 4, 3, 'Garbage truck skipped Lake Road', 'The garbage collection truck did not service Lake Road on its scheduled day, and waste is piling up.', 'public', 'Verified Resolved', 6, 13, NOW() - INTERVAL '30 days'),
  (1019, 104, 5, 5, 'Overgrown grass in Sunrise Colony park', 'Grass in the Sunrise Colony park has grown knee-high and is hiding broken glass and debris.', 'public', 'Resolved – Awaiting Citizen Verification', 7, 15, NOW() - INTERVAL '2 days 6 hours'),
  (1020, 105, 3, 4, 'Dark street near Cedar Heights', 'The streetlight near the Cedar Heights entrance has been out for over a week, making the area unsafe at night.', 'public', 'Verified Resolved', 8, 17, NOW() - INTERVAL '22 days'),
  (1021, 106, 7, 7, 'Drain overflowing near Clock Tower Lane', 'A drain near Clock Tower Lane is overflowing onto the road and has been like this for several days.', 'public', 'In Progress', 9, 19, NOW() - INTERVAL '4 days'),
  (1022, 107, 6, 6, 'Rodent sighting in City Hall Area', 'Residents have reported rats near the waste collection point in City Hall Area.', 'public', 'Verified Resolved', 10, 21, NOW() - INTERVAL '33 days'),
  (1023, 108, 1, 1, 'Water leak flooding Scholar Street sidewalk', 'A continuous water leak on Scholar Street is flooding the sidewalk and wasting a large amount of water.', 'public', 'Submitted', 11, 23, NOW() - INTERVAL '10 hours'),
  (1024, 109, 2, 2, 'Speed breaker damaged on Orchid Lane', 'The speed breaker on Orchid Lane has crumbled, and vehicles are speeding through the residential area.', 'public', 'Under Review', 12, 25, NOW() - INTERVAL '1 day 2 hours'),
  (1025, 110, 4, 3, 'Missed garbage pickup on Rose Avenue', 'Garbage was not collected on Rose Avenue this week. The bins are full and attracting flies.', 'public', 'Resolved – Awaiting Citizen Verification', 1, 3, NOW() - INTERVAL '3 days 3 hours'),
  (1026, 111, 3, 4, 'Streetlight pole leaning in Green Park East', 'A streetlight pole in Green Park East is leaning dangerously after a storm and may fall.', 'public', 'Verified Resolved', 2, 4, NOW() - INTERVAL '45 days'),
  (1027, 112, 8, 8, 'Traffic lights out at Old Town Bazaar junction', 'All traffic lights at the Old Town Bazaar junction are out, causing confusion during peak hours.', 'public', 'Assigned', 4, 8, NOW() - INTERVAL '5 days'),
  (1028, 113, 5, 5, 'Vandalised benches in Industrial Estate park', 'Several benches in the Industrial Estate park have been broken and graffiti has been sprayed on them.', 'public', 'Submitted', 5, 10, NOW() - INTERVAL '12 hours'),
  (1029, 114, 1, 1, 'Muddy water supply in Lakeview Enclave', 'Tap water in Lakeview Enclave has been muddy since yesterday and is not safe for drinking.', 'public', 'In Progress', 6, 12, NOW() - INTERVAL '6 days'),
  (1030, 115, 7, 7, 'Blocked drain causing flooding on Sunrise Colony A', 'A blocked drain on Sunrise Colony A is causing water to flood the entrance of several homes.', 'public', 'Verified Resolved', 7, 14, NOW() - INTERVAL '27 days'),
  (1031, 101, 6, 6, 'Noise complaint from Hill Road workshop', 'A workshop on Hill Road runs loud machinery late into the night, disturbing nearby residents.', 'private', 'Rejected', 8, 16, NOW() - INTERVAL '14 days'),
  (1032, 102, 2, 2, 'Broken kerb near Market Square', 'The kerb near Market Square has broken away, leaving a sharp edge beside the pedestrian path.', 'public', 'Resolved – Awaiting Citizen Verification', 9, 18, NOW() - INTERVAL '2 days 5 hours'),
  (1033, 103, 4, 3, 'Illegal dumping behind Downtown Core', 'Construction waste is being dumped illegally in the open lot behind Downtown Core.', 'public', 'Verified Resolved', 10, 20, NOW() - INTERVAL '38 days'),
  (1034, 104, 1, 1, 'Pipeline leak on University District road', 'A pipeline leak on the University District main road has been running for two days and softening the asphalt.', 'public', 'Verified Resolved', 11, 22, NOW() - INTERVAL '20 days'),
  (1035, 105, 3, 4, 'Two streetlights out near Garden Estate', 'Two streetlights at the Garden Estate entrance are not working, making the gate area very dark.', 'public', 'In Progress', 12, 24, NOW() - INTERVAL '5 days'),
  (1036, 106, 7, 7, 'Drain smell outside house', 'There is a strong drain smell outside my house that gets worse in the evening.', 'private', 'Submitted', 1, 1, NOW() - INTERVAL '8 hours'),
  (1037, 107, 2, 2, 'Pothole reopened after patch work', 'The pothole on Green Park West main road has reopened after the recent patch work.', 'public', 'Reopened', 2, 5, NOW() - INTERVAL '16 days'),
  (1038, 108, 6, 6, 'Mosquito breeding in vacant plot', 'A vacant plot in Riverside Colony has collected rainwater and is breeding mosquitoes.', 'public', 'Verified Resolved', 3, 6, NOW() - INTERVAL '31 days'),
  (1039, 109, 8, 8, 'Signal timing too short for pedestrians', 'The pedestrian green signal at Old Town Bazaar is too short for elderly residents to cross safely.', 'public', 'Resolved – Awaiting Citizen Verification', 4, 9, NOW() - INTERVAL '2 days 7 hours'),
  (1040, 110, 5, 5, 'Playground equipment unsafe', 'The slide in the Industrial Estate playground has a broken railing and exposed bolts.', 'public', 'Verified Resolved', 5, 11, NOW() - INTERVAL '26 days'),
  (1041, 111, 1, 1, 'Water leak wasting supply on Lake Road', 'A water leak on Lake Road has been running continuously and wasting supply for over a week.', 'public', 'Verified Resolved', 6, 13, NOW() - INTERVAL '18 days'),
  (1042, 112, 4, 3, 'Garbage piling up behind Sunrise market', 'Waste is piling up behind the Sunrise Colony market and has not been cleared for several days.', 'public', 'Under Review', 7, 15, NOW() - INTERVAL '2 days 9 hours'),
  (1043, 113, 3, 4, 'Streetlight sparking near Cedar Heights', 'A streetlight near Cedar Heights is sparking and making a buzzing noise. It looks like an electrical hazard.', 'public', 'Submitted', 8, 17, NOW() - INTERVAL '3 hours'),
  (1044, 114, 7, 7, 'Sewage backup in basement', 'Sewage is backing up into the basement of our building and the smell is severe.', 'private', 'Assigned', 9, 19, NOW() - INTERVAL '4 days');

-- Deadlines are always five days after submission.
UPDATE complaints
SET original_deadline = submission_timestamp + INTERVAL '5 days';

-- ---------------------------------------------------------------------------
-- Active department assignments (auto-routed on submission)
-- ---------------------------------------------------------------------------
INSERT INTO complaint_assignments
  (complaint_id, department_id, assigned_user_id, assigning_user_id, assignment_timestamp)
SELECT
  c.id,
  c.department_id,
  CASE c.department_id
    WHEN 1 THEN 206
    WHEN 2 THEN 207
    WHEN 3 THEN 208
    WHEN 4 THEN 209
    WHEN 5 THEN 212
    WHEN 6 THEN 206
    WHEN 7 THEN 208
    WHEN 8 THEN 207
  END,
  215,
  CASE
    WHEN c.id IN (1005, 1013, 1021, 1027) THEN c.submission_timestamp + INTERVAL '1 day'
    ELSE c.submission_timestamp
  END
FROM complaints c;

-- Reassignment history for complaints that were initially mis-routed.
INSERT INTO complaint_assignments
  (complaint_id, department_id, assigned_user_id, assigning_user_id, assignment_timestamp, end_timestamp, reassignment_reason)
VALUES
  (1005, 3, 208, 215, NOW() - INTERVAL '1 day 5 hours', NOW() - INTERVAL '5 hours', 'Reassigned from Sanitation to Drainage & Sewerage'),
  (1013, 3, 208, 215, NOW() - INTERVAL '2 days 8 hours', NOW() - INTERVAL '1 day 8 hours', 'Reassigned from Sanitation to Drainage & Sewerage'),
  (1021, 3, 208, 215, NOW() - INTERVAL '4 days', NOW() - INTERVAL '3 days', 'Reassigned from Sanitation to Drainage & Sewerage'),
  (1027, 2, 207, 215, NOW() - INTERVAL '5 days', NOW() - INTERVAL '4 days', 'Reassigned from Road & Infrastructure to Traffic & Transport');

-- ---------------------------------------------------------------------------
-- Activity timeline (set-based so every complaint has a realistic trail)
-- ---------------------------------------------------------------------------
INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, citizen_id, 'Complaint submitted', 'Grievance submitted through the citizen portal.', submission_timestamp
FROM complaints;

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 201, 'Ward confirmed', 'Ward office confirmed the grievance location and details.', submission_timestamp + INTERVAL '2 hours'
FROM complaints
WHERE status <> 'Submitted' AND submission_timestamp + INTERVAL '2 hours' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 215, 'Assigned to department', 'Auto-routed to the responsible municipal department.', submission_timestamp + INTERVAL '6 hours'
FROM complaints
WHERE status IN ('Assigned', 'In Progress', 'Resolved – Awaiting Citizen Verification', 'Verified Resolved', 'Reopened', 'Rejected')
  AND submission_timestamp + INTERVAL '6 hours' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 215, 'Complaint forwarded', 'Reassigned to the correct department after initial triage.', submission_timestamp + INTERVAL '1 day'
FROM complaints
WHERE id IN (1005, 1013, 1021, 1027)
  AND submission_timestamp + INTERVAL '1 day' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 207, 'Work started', 'Field team began work on the grievance.', submission_timestamp + INTERVAL '1 day 2 hours'
FROM complaints
WHERE status IN ('In Progress', 'Resolved – Awaiting Citizen Verification', 'Verified Resolved', 'Reopened')
  AND submission_timestamp + INTERVAL '1 day 2 hours' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 207, 'Status updated to Resolved – Awaiting Citizen Verification', 'Work completed and submitted for citizen verification.', submission_timestamp + INTERVAL '1 day 8 hours'
FROM complaints
WHERE status IN ('Resolved – Awaiting Citizen Verification', 'Verified Resolved', 'Reopened')
  AND submission_timestamp + INTERVAL '1 day 8 hours' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, citizen_id, 'Citizen verified resolution', 'Citizen confirmed that the issue was resolved.', submission_timestamp + INTERVAL '2 days'
FROM complaints
WHERE status = 'Verified Resolved'
  AND submission_timestamp + INTERVAL '2 days' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, citizen_id, 'Citizen reopened complaint', 'Citizen reported that the issue has returned.', submission_timestamp + INTERVAL '2 days 4 hours'
FROM complaints
WHERE status = 'Reopened'
  AND submission_timestamp + INTERVAL '2 days 4 hours' <= NOW();

INSERT INTO complaint_activities (complaint_id, actor_id, action, notes, timestamp)
SELECT id, 215, 'Status updated to Rejected', 'Complaint rejected after review.', submission_timestamp + INTERVAL '1 day'
FROM complaints
WHERE status = 'Rejected'
  AND submission_timestamp + INTERVAL '1 day' <= NOW();

-- ---------------------------------------------------------------------------
-- Citizen reviews
-- ---------------------------------------------------------------------------
INSERT INTO citizen_reviews
  (complaint_id, citizen_id, rating, comment, verified_status, created_at)
SELECT
  id,
  citizen_id,
  CASE id % 5
    WHEN 0 THEN 5
    WHEN 1 THEN 4
    WHEN 2 THEN 5
    WHEN 3 THEN 3
    ELSE 4
  END,
  CASE id % 5
    WHEN 0 THEN 'Quick response and the issue was fixed properly.'
    WHEN 1 THEN 'Resolved well, though it took a little longer than expected.'
    WHEN 2 THEN 'Great work by the field team. Thank you.'
    WHEN 3 THEN 'Issue is fixed but the area was left a bit messy.'
    ELSE 'Happy with the resolution overall.'
  END,
  'Verified Resolved',
  submission_timestamp + INTERVAL '2 days'
FROM complaints
WHERE status = 'Verified Resolved';

INSERT INTO citizen_reviews
  (complaint_id, citizen_id, rating, comment, verified_status, created_at)
SELECT
  id,
  citizen_id,
  2,
  'The issue came back within a few days of being closed.',
  'Reopened',
  submission_timestamp + INTERVAL '2 days 4 hours'
FROM complaints
WHERE status = 'Reopened';

-- ---------------------------------------------------------------------------
-- Keep sequences ahead of the explicit IDs above
-- ---------------------------------------------------------------------------
SELECT setval(pg_get_serial_sequence('roles', 'id'), COALESCE((SELECT MAX(id) FROM roles), 1));
SELECT setval(pg_get_serial_sequence('users', 'id'), COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval(pg_get_serial_sequence('cities', 'id'), COALESCE((SELECT MAX(id) FROM cities), 1));
SELECT setval(pg_get_serial_sequence('zones', 'id'), COALESCE((SELECT MAX(id) FROM zones), 1));
SELECT setval(pg_get_serial_sequence('wards', 'id'), COALESCE((SELECT MAX(id) FROM wards), 1));
SELECT setval(pg_get_serial_sequence('localities', 'id'), COALESCE((SELECT MAX(id) FROM localities), 1));
SELECT setval(pg_get_serial_sequence('departments', 'id'), COALESCE((SELECT MAX(id) FROM departments), 1));
SELECT setval(pg_get_serial_sequence('complaint_categories', 'id'), COALESCE((SELECT MAX(id) FROM complaint_categories), 1));
SELECT setval(pg_get_serial_sequence('complaints', 'id'), COALESCE((SELECT MAX(id) FROM complaints), 1));
SELECT setval(pg_get_serial_sequence('complaint_activities', 'id'), COALESCE((SELECT MAX(id) FROM complaint_activities), 1));
SELECT setval(pg_get_serial_sequence('citizen_reviews', 'id'), COALESCE((SELECT MAX(id) FROM citizen_reviews), 1));
SELECT setval(pg_get_serial_sequence('complaint_assignments', 'id'), COALESCE((SELECT MAX(id) FROM complaint_assignments), 1));
