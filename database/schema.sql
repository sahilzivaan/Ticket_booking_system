-- PulseStage Ticket Booking System - Database Schema
-- Target: MySQL 8.4+ (WAMP)

CREATE DATABASE IF NOT EXISTS `ticket_booking_db`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `ticket_booking_db`;

-- Users table
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` VARCHAR(120) NOT NULL,
  `email` VARCHAR(191) NOT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('user', 'admin') NOT NULL DEFAULT 'user',
  `initials` VARCHAR(10) NOT NULL DEFAULT 'PS',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_users_email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Events table
CREATE TABLE IF NOT EXISTS `events` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `code` VARCHAR(50) NOT NULL,
  `name` VARCHAR(200) NOT NULL,
  `category` ENUM(
    'Music',
    'Technology',
    'Business',
    'Sports',
    'Entertainment',
    'Workshops',
    'Other'
  ) NOT NULL DEFAULT 'Other',
  `event_date` DATE NOT NULL,
  `event_time` VARCHAR(20) NOT NULL,
  `venue` VARCHAR(255) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
  `total_seats` INT UNSIGNED NOT NULL,
  `available_seats` INT UNSIGNED NOT NULL,
  `status` ENUM('Upcoming', 'Trending', 'Sold Out', 'Cancelled') NOT NULL DEFAULT 'Upcoming',
  `featured` TINYINT(1) NOT NULL DEFAULT 0,
  `organizer` VARCHAR(150) NOT NULL,
  `image` TEXT NULL,
  `description` TEXT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_events_code` (`code`),
  KEY `idx_events_category` (`category`),
  KEY `idx_events_status` (`status`),
  KEY `idx_events_date` (`event_date`),
  CONSTRAINT `chk_events_seats` CHECK (`available_seats` <= `total_seats`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bookings table
CREATE TABLE IF NOT EXISTS `bookings` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT,
  `booking_code` VARCHAR(32) NOT NULL,
  `user_id` INT UNSIGNED NULL,
  `event_id` INT UNSIGNED NOT NULL,
  `tickets` INT UNSIGNED NOT NULL,
  `price_per_ticket` DECIMAL(10, 2) NOT NULL,
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `booking_date` DATE NOT NULL,
  `status` ENUM('Confirmed', 'Cancelled') NOT NULL DEFAULT 'Confirmed',
  `customer_name` VARCHAR(120) NOT NULL,
  `customer_email` VARCHAR(191) NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_bookings_code` (`booking_code`),
  KEY `idx_bookings_user_id` (`user_id`),
  KEY `idx_bookings_event_id` (`event_id`),
  KEY `idx_bookings_status` (`status`),
  KEY `idx_bookings_customer_email` (`customer_email`),
  CONSTRAINT `chk_bookings_tickets` CHECK (`tickets` > 0),
  CONSTRAINT `fk_bookings_user`
    FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_bookings_event`
    FOREIGN KEY (`event_id`) REFERENCES `events` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
