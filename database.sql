-- Database schema for THEME Payment System
-- MySQL/MariaDB

-- Create database
CREATE DATABASE IF NOT EXISTS theme_payment CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE theme_payment;

-- Table: orders
CREATE TABLE IF NOT EXISTS orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) UNIQUE NOT NULL,
    order_code BIGINT UNIQUE NOT NULL,
    payment_link_id VARCHAR(200),
    customer_email VARCHAR(255) NOT NULL,
    customer_name VARCHAR(255),
    amount INT NOT NULL,
    package_name VARCHAR(255) NOT NULL,
    pricing_id VARCHAR(50),
    quantity INT DEFAULT 1,
    coupon_code VARCHAR(50),
    discount_amount INT DEFAULT 0,
    status ENUM('PENDING', 'PAID', 'CANCELLED', 'EXPIRED', 'DELIVERED') DEFAULT 'PENDING',
    payment_status ENUM('pending', 'success', 'failed') DEFAULT 'pending',
    keys_sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_order_id (order_id),
    INDEX idx_customer_email (customer_email),
    INDEX idx_status (status),
    INDEX idx_created_at (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: keys
CREATE TABLE IF NOT EXISTS `keys` (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    key_value VARCHAR(255) NOT NULL,
    pricing_id VARCHAR(50),
    status ENUM('active', 'used', 'expired') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_key_value (key_value),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Table: coupons (optional)
CREATE TABLE IF NOT EXISTS coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) UNIQUE NOT NULL,
    discount_type ENUM('percent', 'fixed') DEFAULT 'fixed',
    discount_value INT NOT NULL,
    min_order_value INT DEFAULT 0,
    max_uses INT DEFAULT -1,
    used_count INT DEFAULT 0,
    status ENUM('active', 'inactive', 'expired') DEFAULT 'active',
    starts_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (code),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample coupons
INSERT INTO coupons (code, discount_type, discount_value, min_order_value, max_uses) VALUES
('WELCOME10', 'percent', 10, 0, 100),
('FIRST20', 'percent', 20, 50000, 50),
('SAVE5K', 'fixed', 5000, 10000, -1);

-- Table: pricing (gói key)
CREATE TABLE IF NOT EXISTS pricing (
    id INT AUTO_INCREMENT PRIMARY KEY,
    pricing_id VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(255) NOT NULL,
    duration_days INT NOT NULL,
    price INT NOT NULL,
    status ENUM('active', 'inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_pricing_id (pricing_id),
    INDEX idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Insert sample pricing
INSERT INTO pricing (pricing_id, name, duration_days, price) VALUES
('5', 'Key 1 Ngày', 1, 10000),
('6', 'Key 1 Tuần', 7, 60000),
('7', 'Key 1 Tháng', 30, 139000);

-- Table: payment_logs (optional - for tracking)
CREATE TABLE IF NOT EXISTS payment_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    order_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(50) NOT NULL,
    data JSON,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE,
    INDEX idx_order_id (order_id),
    INDEX idx_event_type (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- View: order_summary
CREATE OR REPLACE VIEW order_summary AS
SELECT 
    o.id,
    o.order_id,
    o.customer_email,
    o.package_name,
    o.amount,
    o.status,
    o.payment_status,
    COUNT(k.id) as keys_count,
    o.created_at
FROM orders o
LEFT JOIN `keys` k ON o.order_id = k.order_id
GROUP BY o.id, o.order_id, o.customer_email, o.package_name, o.amount, o.status, o.payment_status, o.created_at;


