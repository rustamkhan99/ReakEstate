-- Real Estate Plot Management System
-- Database: real_estate_db

CREATE DATABASE IF NOT EXISTS real_estate_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE real_estate_db;

-- Company Settings
CREATE TABLE IF NOT EXISTS company_settings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    logo VARCHAR(500),
    name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(100),
    ntn VARCHAR(100),
    strn VARCHAR(100),
    address TEXT,
    city VARCHAR(100),
    province VARCHAR(100),
    country VARCHAR(100) DEFAULT 'Pakistan',
    phone VARCHAR(100),
    phone_alternate VARCHAR(100),
    email VARCHAR(255),
    website VARCHAR(255),
    tagline VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Users (staff)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('super_admin','admin','manager','accountant','data_entry') NOT NULL DEFAULT 'data_entry',
    status ENUM('active','inactive') NOT NULL DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Projects
CREATE TABLE IF NOT EXISTS projects (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    location TEXT,
    total_area DECIMAL(15,2),
    area_unit ENUM('kanal','marla','sqft','acres') DEFAULT 'marla',
    city VARCHAR(100),
    description TEXT,
    status ENUM('planning','active','completed') DEFAULT 'planning',
    start_date DATE,
    map_image VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Blocks
CREATE TABLE IF NOT EXISTS blocks (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    status ENUM('active','inactive') DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
);

-- Plots
CREATE TABLE IF NOT EXISTS plots (
    id INT AUTO_INCREMENT PRIMARY KEY,
    project_id INT NOT NULL,
    block_id INT NOT NULL,
    plot_number VARCHAR(50) NOT NULL,
    plot_type ENUM('residential','commercial','semi_commercial','park','mosque','road','reserved') DEFAULT 'residential',
    size DECIMAL(10,2),
    size_unit ENUM('marla','kanal','sqft') DEFAULT 'marla',
    dimensions VARCHAR(100),
    corner_plot TINYINT(1) DEFAULT 0,
    status ENUM('available','booked','sold','on_hold','reserved') DEFAULT 'available',
    full_price DECIMAL(15,2) DEFAULT 0,
    notes TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE,
    FOREIGN KEY (block_id) REFERENCES blocks(id) ON DELETE CASCADE
);

-- Customers
CREATE TABLE IF NOT EXISTS customers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    father_husband_name VARCHAR(255),
    cnic VARCHAR(20) NOT NULL UNIQUE,
    dob DATE,
    phone_primary VARCHAR(20),
    phone_alternate VARCHAR(20),
    email VARCHAR(255),
    address TEXT,
    city VARCHAR(100),
    nominee_name VARCHAR(255),
    nominee_cnic VARCHAR(20),
    nominee_relation VARCHAR(100),
    photo VARCHAR(500),
    cnic_front VARCHAR(500),
    cnic_back VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Bookings
CREATE TABLE IF NOT EXISTS bookings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    plot_id INT NOT NULL,
    customer_id INT NOT NULL,
    sale_date DATE NOT NULL,
    full_price DECIMAL(15,2) NOT NULL,
    advance_amount DECIMAL(15,2) DEFAULT 0,
    advance_mode ENUM('cash','cheque','bank_transfer','online') DEFAULT 'cash',
    advance_reference VARCHAR(255),
    remaining_amount DECIMAL(15,2) DEFAULT 0,
    installment_months INT DEFAULT 0,
    total_installments INT DEFAULT 0,
    monthly_amount DECIMAL(15,2) DEFAULT 0,
    sale_agent VARCHAR(255),
    remarks TEXT,
    status ENUM('active','completed','cancelled') DEFAULT 'active',
    created_by INT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (plot_id) REFERENCES plots(id),
    FOREIGN KEY (customer_id) REFERENCES customers(id),
    FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
);

-- Temporary Files (Allotment Letters)
CREATE TABLE IF NOT EXISTS temporary_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL UNIQUE,
    file_number VARCHAR(50) NOT NULL UNIQUE,
    issue_date DATE NOT NULL,
    status ENUM('issued','pending') DEFAULT 'pending',
    pdf_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Builder Files (Ownership Records)
CREATE TABLE IF NOT EXISTS builder_files (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL UNIQUE,
    temporary_file_id INT NOT NULL,
    file_number VARCHAR(50) NOT NULL UNIQUE,
    issue_date DATE NOT NULL,
    status ENUM('issued','pending') DEFAULT 'pending',
    pdf_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (temporary_file_id) REFERENCES temporary_files(id)
);

-- Installments
CREATE TABLE IF NOT EXISTS installments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    installment_number INT NOT NULL,
    due_date DATE NOT NULL,
    amount DECIMAL(15,2) NOT NULL,
    status ENUM('pending','paid','partial','overdue') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
);

-- Payments
CREATE TABLE IF NOT EXISTS payments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    booking_id INT NOT NULL,
    installment_id INT,
    payment_date DATE NOT NULL,
    amount_paid DECIMAL(15,2) NOT NULL,
    payment_mode ENUM('cash','cheque','bank_transfer','online') DEFAULT 'cash',
    reference_number VARCHAR(255),
    late_fee DECIMAL(15,2) DEFAULT 0,
    received_by VARCHAR(255),
    remarks TEXT,
    receipt_number VARCHAR(50) NOT NULL UNIQUE,
    receipt_pdf_path VARCHAR(500),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE,
    FOREIGN KEY (installment_id) REFERENCES installments(id) ON DELETE SET NULL
);

-- Counters for sequential numbering
CREATE TABLE IF NOT EXISTS document_counters (
    id INT AUTO_INCREMENT PRIMARY KEY,
    counter_type ENUM('temp_file','builder_file','receipt') NOT NULL UNIQUE,
    year YEAR NOT NULL,
    last_number INT DEFAULT 0
);

-- Default super admin (password: Admin@1234)
INSERT IGNORE INTO users (name, email, password, role, status)
VALUES ('Super Admin', 'admin@realestate.com', '$2y$10$TbHG5iPZZJCTKtPqthPPceh93gypjNnom5uTURKATxfvb6pr6MvTu', 'super_admin', 'active');

-- Default company settings
INSERT IGNORE INTO company_settings (name, email) VALUES ('Real Estate Company', 'info@realestate.com');

-- Initialize counters
INSERT IGNORE INTO document_counters (counter_type, year, last_number) VALUES
('temp_file', YEAR(NOW()), 0),
('builder_file', YEAR(NOW()), 0),
('receipt', YEAR(NOW()), 0);
