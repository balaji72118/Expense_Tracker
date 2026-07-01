CREATE DATABASE IF NOT EXISTS expense_tracker;
USE expense_tracker;

CREATE TABLE IF NOT EXISTS transactions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  date DATE NOT NULL,
  kind ENUM('income', 'expense') NOT NULL,
  category VARCHAR(50) NOT NULL,
  description VARCHAR(255),
  amount DECIMAL(10, 2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Optional: a few starter rows matching the example data
INSERT INTO transactions (date, kind, category, description, amount) VALUES
  (CURDATE(), 'expense', 'other_expense', 'Expense', 500),
  (CURDATE(), 'income', 'other_income', 'Income', 400),
  (CURDATE(), 'expense', 'sip', 'SIP', 6000),
  (DATE_ADD(CURDATE(), INTERVAL 1 DAY), 'expense', 'wifi', 'Wifi', 600),
  (CURDATE(), 'expense', 'friends', 'Lent to friend', 500);
