-- DriveEase – Driving School Management System
-- Realistic Sample Seed Data (Demo password for all accounts: Password123!)
USE driveease_db;

-- BCrypt hash for 'Password123!'
SET @demo_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';

-- Courses (Car & Two-Wheeler, Beginner & Advanced)
INSERT IGNORE INTO courses (id, code, title, vehicle_type, level, description, total_hours, total_sessions, fee, active) VALUES
(1, 'CAR-BEG-101', 'Car Foundation & City Driving', 'CAR', 'BEGINNER', 'Complete beginner curriculum covering cockpit drills, clutch control, lane discipline, roundabouts, and urban traffic confidence.', 20, 10, 499.00, TRUE),
(2, 'CAR-ADV-201', 'Defensive Highway & Night Mastery', 'CAR', 'ADVANCED', 'Advanced highway merging, wet-weather braking, night visibility, parallel & tight-bay parking, and hazard anticipation.', 14, 7, 389.00, TRUE),
(3, 'CAR-BEG-102', 'Automatic Transmission Fast-Track', 'CAR', 'BEGINNER', 'Stress-free automatic car training focused on road signs, urban intersections, hill starts, and DMV road-test readiness.', 16, 8, 449.00, TRUE),
(4, 'TW-BEG-101', 'Two-Wheeler Balance & Street Riding', 'TWO_WHEELER', 'BEGINNER', 'Essential motorcycle & scooter control: balance, figure-8 maneuvering, emergency braking, and urban commuter safety.', 12, 6, 249.00, TRUE),
(5, 'TW-ADV-201', 'Pro Motorcycle Cornering & Touring', 'TWO_WHEELER', 'ADVANCED', 'Counter-steering, progressive braking, canyon cornering lines, group riding signals, and expressway safety.', 10, 5, 299.00, TRUE),
(6, 'CAR-ADV-202', 'Road Test Readiness Intensive', 'CAR', 'ADVANCED', 'Mock driving examination routes, three-point turns, reverse bay parking, and examiner feedback scoring.', 8, 4, 229.00, TRUE);

-- Users (1 Admin, 5 Instructors, 8 Learners)
INSERT IGNORE INTO users (id, full_name, email, password_hash, phone, role, active) VALUES
(1, 'Aarav Mehta', 'admin@driveease.com', @demo_hash, '+1 (555) 210-1000', 'ADMIN', TRUE),
(2, 'Marcus Vance', 'marcus.vance@driveease.com', @demo_hash, '+1 (555) 210-2001', 'INSTRUCTOR', TRUE),
(3, 'Elena Rostova', 'elena.rostova@driveease.com', @demo_hash, '+1 (555) 210-2002', 'INSTRUCTOR', TRUE),
(4, 'Devon Brooks', 'devon.brooks@driveease.com', @demo_hash, '+1 (555) 210-2003', 'INSTRUCTOR', TRUE),
(5, 'Priya Nair', 'priya.nair@driveease.com', @demo_hash, '+1 (555) 210-2004', 'INSTRUCTOR', TRUE),
(6, 'Carlos Mendez', 'carlos.mendez@driveease.com', @demo_hash, '+1 (555) 210-2005', 'INSTRUCTOR', TRUE),
(7, 'Sophia Chen', 'sophia.chen@driveease.com', @demo_hash, '+1 (555) 340-3001', 'LEARNER', TRUE),
(8, 'Liam OConnor', 'liam.oconnor@driveease.com', @demo_hash, '+1 (555) 340-3002', 'LEARNER', TRUE),
(9, 'Maya Patel', 'maya.patel@driveease.com', @demo_hash, '+1 (555) 340-3003', 'LEARNER', TRUE),
(10, 'Noah Williams', 'noah.williams@driveease.com', @demo_hash, '+1 (555) 340-3004', 'LEARNER', TRUE),
(11, 'Zoe Kim', 'zoe.kim@driveease.com', @demo_hash, '+1 (555) 340-3005', 'LEARNER', TRUE),
(12, 'Ethan Alvarez', 'ethan.alvarez@driveease.com', @demo_hash, '+1 (555) 340-3006', 'LEARNER', TRUE),
(13, 'Hannah Brooks', 'hannah.brooks@driveease.com', @demo_hash, '+1 (555) 340-3007', 'LEARNER', TRUE),
(14, 'Kabir Sharma', 'kabir.sharma@driveease.com', @demo_hash, '+1 (555) 340-3008', 'LEARNER', TRUE);

-- Instructors
INSERT IGNORE INTO instructors (id, user_id, specialization, license_number, experience_years, availability_status, working_days, working_hours_start, working_hours_end, vehicle_assigned, bio, rating) VALUES
(1, 2, 'CAR', 'INS-CA-88412', 11, 'AVAILABLE', 'Mon - Sat', '08:00:00', '18:00:00', '2025 Honda Civic Dual-Control', 'Former defensive driving examiner specializing in anxious beginners and urban traffic mastery.', 4.92),
(2, 3, 'BOTH', 'INS-CA-77109', 8, 'AVAILABLE', 'Mon - Fri', '09:00:00', '17:30:00', '2025 Toyota Corolla Hybrid / Yamaha MT-03', 'Certified dual-category instructor for automatic cars and commuter motorcycles.', 4.88),
(3, 4, 'TWO_WHEELER', 'INS-MC-55320', 9, 'ON_DUTY', 'Tue - Sun', '07:30:00', '16:30:00', '2025 Kawasaki Z400 ABS', 'MSF-certified motorcycle coach focused on precision low-speed balance and cornering.', 4.95),
(4, 5, 'CAR', 'INS-CA-99231', 6, 'AVAILABLE', 'Mon - Sat', '10:00:00', '19:00:00', '2025 Hyundai Elantra Dual-Control', 'Patient, structured coach with a 96% first-attempt DMV pass rate.', 4.85),
(5, 6, 'BOTH', 'INS-CA-66418', 14, 'ON_LEAVE', 'Wed - Sun', '08:00:00', '17:00:00', '2025 Mazda3 Sedan / Honda CB300R', 'Senior fleet trainer specializing in highway defensive tactics and road-test preparation.', 4.90);

-- Learners
INSERT IGNORE INTO learners (id, user_id, date_of_birth, address, license_permit_number, preferred_vehicle_type, enrolled_course_id, assigned_instructor_id, enrollment_date, progress_percentage, status) VALUES
(1, 7, '2003-04-14', '420 Pinecrest Ave, Suite 4B', 'LP-2026-9011', 'CAR', 1, 1, '2026-10-05', 60, 'ACTIVE'),
(2, 8, '2001-08-22', '118 Oakridge Blvd', 'LP-2026-9012', 'CAR', 2, 2, '2026-10-12', 71, 'ACTIVE'),
(3, 9, '2004-01-30', '89 Maplewood Lane', 'LP-2026-9013', 'TWO_WHEELER', 4, 3, '2026-11-02', 50, 'ACTIVE'),
(4, 10, '1999-11-09', '742 Harbor View Rd', 'LP-2026-9014', 'CAR', 3, 4, '2026-11-10', 38, 'ACTIVE'),
(5, 11, '2002-06-19', '305 Sunset Terrace', 'LP-2026-9015', 'TWO_WHEELER', 5, 3, '2026-09-18', 100, 'COMPLETED'),
(6, 12, '2000-02-27', '612 Cedar Park Way', 'LP-2026-9016', 'CAR', 1, 1, '2026-11-22', 20, 'ACTIVE'),
(7, 13, '2003-09-03', '54 Willow Creek Dr', 'LP-2026-9017', 'CAR', 6, 4, '2026-11-28', 25, 'ACTIVE'),
(8, 14, '1998-12-15', '910 Metro Plaza Apt 12', 'LP-2026-9018', 'TWO_WHEELER', 4, 2, '2026-12-01', 17, 'ACTIVE');

-- Lessons
INSERT IGNORE INTO lessons (id, learner_id, instructor_id, course_id, lesson_date, start_time, end_time, session_number, topic, pickup_location, status, progress_notes, score) VALUES
(1, 1, 1, 1, '2026-11-18', '09:00:00', '11:00:00', 1, 'Cockpit Drill, Mirrors & Smooth Starts', 'DriveEase Main Campus', 'COMPLETED', 'Great pedal sensitivity and mirror checks.', 88),
(2, 1, 1, 1, '2026-11-25', '09:00:00', '11:00:00', 2, 'Urban Intersections & Lane Changes', '420 Pinecrest Ave', 'COMPLETED', 'Confident blind-spot checks during lane merges.', 91),
(3, 1, 1, 1, '2026-12-16', '10:00:00', '12:00:00', 3, 'Parallel Parking & Three-Point Turns', 'Downtown Practice Zone', 'SCHEDULED', NULL, NULL),
(4, 2, 2, 2, '2026-11-20', '14:00:00', '16:00:00', 4, 'Highway Merging & Speed Matching', 'DriveEase North Lot', 'COMPLETED', 'Smooth acceleration on short on-ramps.', 93),
(5, 2, 2, 2, '2026-12-17', '14:00:00', '16:00:00', 5, 'Night Driving & Glare Management', '118 Oakridge Blvd', 'SCHEDULED', NULL, NULL),
(6, 3, 3, 4, '2026-11-28', '08:00:00', '10:00:00', 2, 'Clutch Friction Zone & Figure-8 Cones', 'MotorTrack Training Pad', 'COMPLETED', 'Clean throttle modulation in tight turns.', 89),
(7, 3, 3, 4, '2026-12-15', '09:00:00', '11:00:00', 3, 'Emergency Braking & Swere Drills', 'MotorTrack Training Pad', 'RESCHEDULED', 'Moved to morning slot per weather update.', NULL),
(8, 4, 4, 3, '2026-12-03', '11:00:00', '13:00:00', 2, 'Roundabouts & Pedestrian Right-of-Way', '742 Harbor View Rd', 'COMPLETED', 'Needs slightly earlier braking before crosswalks.', 84),
(9, 4, 4, 3, '2026-12-18', '11:00:00', '13:00:00', 3, 'Hill Starts & Multi-Lane Arterials', '742 Harbor View Rd', 'SCHEDULED', NULL, NULL),
(10, 5, 3, 5, '2026-10-29', '08:00:00', '10:00:00', 5, 'Final Touring Assessment & Counter-Steering', 'Ridgeway Scenic Loop', 'COMPLETED', 'Passed final assessment with distinction.', 97),
(11, 6, 1, 1, '2026-12-09', '15:00:00', '17:00:00', 1, 'Basic Steering Control & Residential Streets', '612 Cedar Park Way', 'COMPLETED', 'Steady steering wheel posture.', 86),
(12, 6, 1, 1, '2026-12-19', '15:00:00', '17:00:00', 2, 'Traffic Signals & Right/Left Turns', '612 Cedar Park Way', 'SCHEDULED', NULL, NULL),
(13, 7, 4, 6, '2026-12-11', '13:00:00', '15:00:00', 1, 'Mock Exam Route A & Reverse Bay Parking', '54 Willow Creek Dr', 'CANCELLED', 'Learner requested cancellation due to schedule conflict.', NULL),
(14, 8, 2, 4, '2026-12-20', '10:00:00', '12:00:00', 1, 'Helmet Fit, Balance & Throttle Control', 'DriveEase Main Campus', 'SCHEDULED', NULL, NULL);

-- Payments
INSERT IGNORE INTO payments (id, learner_id, course_id, amount, total_course_fee, payment_method, status, transaction_ref, payment_date, due_date, notes) VALUES
(1, 1, 1, 499.00, 499.00, 'CARD', 'PAID', 'TXN-DE-20261005-01', '2026-10-05', '2026-10-05', 'Full upfront tuition settled.'),
(2, 2, 2, 389.00, 389.00, 'UPI', 'PAID', 'TXN-DE-20261012-02', '2026-10-12', '2026-10-12', 'Highway Mastery course full payment.'),
(3, 3, 4, 150.00, 249.00, 'CARD', 'PARTIAL', 'TXN-DE-20261102-03', '2026-11-02', '2026-12-20', 'Installment 1 of 2; $99 remaining.'),
(4, 4, 3, 449.00, 449.00, 'BANK_TRANSFER', 'PAID', 'TXN-DE-20261110-04', '2026-11-10', '2026-11-10', 'Wire transfer verified.'),
(5, 5, 5, 299.00, 299.00, 'CARD', 'PAID', 'TXN-DE-20260918-05', '2026-09-18', '2026-09-18', 'Course completed and paid in full.'),
(6, 6, 1, 0.00, 499.00, 'CASH', 'PENDING', 'TXN-DE-20261122-06', '2026-11-22', '2026-12-24', 'Invoice issued; awaiting payment.'),
(7, 7, 6, 229.00, 229.00, 'UPI', 'PAID', 'TXN-DE-20261128-07', '2026-11-28', '2026-11-28', 'Intensive road test pack paid.'),
(8, 8, 4, 100.00, 249.00, 'CARD', 'PARTIAL', 'TXN-DE-20261201-08', '2026-12-01', '2026-12-28', 'Deposit received; balance $149 due.');

-- Notifications
INSERT IGNORE INTO notifications (id, user_id, title, message, type, is_read) VALUES
(1, 1, 'Pending Tuition Follow-Up', 'Ethan Alvarez has a pending balance of $499.00 for Car Foundation & City Driving.', 'PAYMENT', FALSE),
(2, 1, 'Lesson Rescheduled', 'Maya Patel session #3 with Devon Brooks was rescheduled to Dec 15, 09:00 AM.', 'BOOKING', FALSE),
(3, 7, 'Upcoming Driving Lesson', 'Your next session (Parallel Parking & Three-Point Turns) with Marcus Vance is on Dec 16 at 10:00 AM.', 'BOOKING', FALSE),
(4, 7, 'Progress Updated', 'You earned a score of 91/100 on Urban Intersections & Lane Changes!', 'PROGRESS', TRUE),
(5, 2, 'New Lesson Assigned', 'Ethan Alvarez is scheduled for Session #2 on Dec 19 at 03:00 PM.', 'BOOKING', FALSE);
