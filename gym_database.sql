-- Create the `gym_database`
CREATE DATABASE IF NOT EXISTS gym_database;
USE gym_database;

-- Create the `users` table (for storing user data)
CREATE TABLE IF NOT EXISTS users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(255) NOT NULL,
    password VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL
);

-- Create the `classes` table (for storing class details)
CREATE TABLE IF NOT EXISTS classes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    class_name VARCHAR(255) NOT NULL,
    schedule_time VARCHAR(255) NOT NULL,
    instructor VARCHAR(255),
    duration VARCHAR(50)
);

-- Insert some initial data into `classes` table (for testing)
INSERT INTO classes (class_name, schedule_time, instructor, duration) VALUES
('Yoga', 'Monday 7:00 AM', 'John Doe', '60 mins'),
('Zumba', 'Wednesday 6:00 PM', 'Jane Smith', '45 mins'),
('Weight Training', 'Friday 5:00 PM', 'Mike Johnson', '90 mins');

-- Query to get all classes
SELECT * FROM classes;

-- Query to get all users
SELECT * FROM users;

-- Query to get specific class by id
SELECT * FROM classes WHERE id = 1;

-- Query to get specific user by username
SELECT * FROM users WHERE username = 'admin';

-- Query to add a new class (this query will be used in the backend when adding a new class)
INSERT INTO classes (class_name, schedule_time, instructor, duration) 
VALUES ('Yoga', 'Monday 7:00 AM', 'John Doe', '60 mins');

-- Query to update an existing class
UPDATE classes
SET class_name = 'Yoga', schedule_time = 'Monday 7:00 AM', instructor = 'John Doe', duration = '60 mins'
WHERE id = 1;

-- Query to delete a class by id
DELETE FROM classes WHERE id = 1;

-- Query to insert a new user (this query will be used in the backend during registration)
INSERT INTO users (username, password, email) 
VALUES ('rexy', 'rexy', 'rexy@gmail.com');

-- Query to check user login (use this query in backend to authenticate users)
SELECT * FROM users WHERE username = 'rexy' AND password = 'rexy';
