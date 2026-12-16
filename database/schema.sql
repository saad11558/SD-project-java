-- DriveEase – Driving School Management System
-- Project ID: 79 | Domain: Transport and Travel
-- MySQL 8.0+ / MariaDB 10.4+ Compatible Schema

CREATE DATABASE IF NOT EXISTS driveease_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE driveease_db;

-- 1. Users table (Authentication & Role-based Access)
CREATE TABLE IF NOT EXISTS users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    phone VARCHAR(30) NOT NULL,
    role ENUM('ADMIN', 'INSTRUCTOR', 'LEARNER') NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_users_role (role),
    INDEX idx_users_email (email)
) ENGINE=InnoDB;

-- 2. Courses table (Beginner, Advanced, Car, Two-Wheeler)
CREATE TABLE IF NOT EXISTS courses (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(30) NOT NULL UNIQUE,
    title VARCHAR(150) NOT NULL,
    vehicle_type ENUM('CAR', 'TWO_WHEELER') NOT NULL,
    level ENUM('BEGINNER', 'ADVANCED') NOT NULL,
    description TEXT NOT NULL,
    total_hours INT NOT NULL,
    total_sessions INT NOT NULL,
    fee DECIMAL(10, 2) NOT NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_courses_vehicle_level (vehicle_type, level)
) ENGINE=InnoDB;

-- 3. Instructors table
CREATE TABLE IF NOT EXISTS instructors (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    specialization ENUM('CAR', 'TWO_WHEELER', 'BOTH') NOT NULL,
    license_number VARCHAR(60) NOT NULL UNIQUE,
    experience_years INT NOT NULL DEFAULT 1,
    availability_status ENUM('AVAILABLE', 'ON_DUTY', 'ON_LEAVE') NOT NULL DEFAULT 'AVAILABLE',
    working_days VARCHAR(100) NOT NULL DEFAULT 'Mon - Sat',
    working_hours_start TIME NOT NULL DEFAULT '08:00:00',
    working_hours_end TIME NOT NULL DEFAULT '18:00:00',
    vehicle_assigned VARCHAR(120) NOT NULL,
    bio TEXT,
    rating DECIMAL(3, 2) NOT NULL DEFAULT 4.80,
    CONSTRAINT fk_instructor_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- 4. Learners table
CREATE TABLE IF NOT EXISTS learners (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL UNIQUE,
    date_of_birth DATE,
    address VARCHAR(255),
    license_permit_number VARCHAR(60),
    preferred_vehicle_type ENUM('CAR', 'TWO_WHEELER') NOT NULL DEFAULT 'CAR',
    enrolled_course_id BIGINT NULL,
    assigned_instructor_id BIGINT NULL,
    enrollment_date DATE NOT NULL,
    progress_percentage INT NOT NULL DEFAULT 0,
    status ENUM('ACTIVE', 'COMPLETED', 'PAUSED') NOT NULL DEFAULT 'ACTIVE',
    CONSTRAINT fk_learner_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_learner_course FOREIGN KEY (enrolled_course_id) REFERENCES courses(id) ON DELETE SET NULL,
    CONSTRAINT fk_learner_instructor FOREIGN KEY (assigned_instructor_id) REFERENCES instructors(id) ON DELETE SET NULL
) ENGINE=InnoDB;

-- 5. Lessons table (Scheduling, Tracking, Double-Booking Prevention)
CREATE TABLE IF NOT EXISTS lessons (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    learner_id BIGINT NOT NULL,
    instructor_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    lesson_date DATE NOT NULL,
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    session_number INT NOT NULL DEFAULT 1,
    topic VARCHAR(180) NOT NULL,
    pickup_location VARCHAR(200),
    status ENUM('SCHEDULED', 'RESCHEDULED', 'COMPLETED', 'CANCELLED') NOT NULL DEFAULT 'SCHEDULED',
    progress_notes TEXT,
    score INT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_lesson_learner FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE,
    CONSTRAINT fk_lesson_instructor FOREIGN KEY (instructor_id) REFERENCES instructors(id) ON DELETE CASCADE,
    CONSTRAINT fk_lesson_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_lesson_instructor_date (instructor_id, lesson_date, status),
    INDEX idx_lesson_learner_date (learner_id, lesson_date)
) ENGINE=InnoDB;

-- 6. Payments table
CREATE TABLE IF NOT EXISTS payments (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    learner_id BIGINT NOT NULL,
    course_id BIGINT NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    total_course_fee DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('CARD', 'UPI', 'BANK_TRANSFER', 'CASH') NOT NULL DEFAULT 'CARD',
    status ENUM('PAID', 'PENDING', 'PARTIAL', 'REFUNDED') NOT NULL DEFAULT 'PENDING',
    transaction_ref VARCHAR(80) NOT NULL UNIQUE,
    payment_date DATE NOT NULL,
    due_date DATE NULL,
    notes VARCHAR(255),
    CONSTRAINT fk_payment_learner FOREIGN KEY (learner_id) REFERENCES learners(id) ON DELETE CASCADE,
    CONSTRAINT fk_payment_course FOREIGN KEY (course_id) REFERENCES courses(id) ON DELETE CASCADE,
    INDEX idx_payment_status (status),
    INDEX idx_payment_date (payment_date)
) ENGINE=InnoDB;

-- 7. Notifications table
CREATE TABLE IF NOT EXISTS notifications (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id BIGINT NOT NULL,
    title VARCHAR(150) NOT NULL,
    message TEXT NOT NULL,
    type ENUM('BOOKING', 'PAYMENT', 'PROGRESS', 'SYSTEM') NOT NULL DEFAULT 'SYSTEM',
    is_read BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_notification_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_notification_user_read (user_id, is_read)
) ENGINE=InnoDB;
