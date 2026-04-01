-- Create the cropcare database
CREATE DATABASE IF NOT EXISTS cropcare CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Create the cropcare user and grant privileges
CREATE USER IF NOT EXISTS 'cropcare'@'localhost' IDENTIFIED BY 'sowmya@123';

-- Grant all privileges on the cropcare database
GRANT ALL PRIVILEGES ON cropcare.* TO 'cropcare'@'localhost';

-- Refresh privileges
FLUSH PRIVILEGES;

-- Switch to the database
USE cropcare;

-- Display success message
SELECT 'Database and user setup complete!' AS status;
