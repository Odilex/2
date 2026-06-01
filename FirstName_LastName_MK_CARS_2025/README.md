# HR System Project

Exam work for MK_CARS HR management.

## Setup

1. Run the SQL script below in MySQL.
2. Update .env in backend folder.
3. run `npm install` in both front and back folders.
4. Run `node seed.js` in backend for the admin user.
5. `node server.js` for backend.
6. `npm run dev` for frontend.

Admin: admin / password123

## Database Schema (SQL)

```sql
CREATE DATABASE mk_cars;
USE mk_cars;

CREATE TABLE mk_post (
    PostID INT AUTO_INCREMENT PRIMARY KEY,
    PostName VARCHAR(100) NOT NULL
);

CREATE TABLE mk_employees (
    EmployeeID INT AUTO_INCREMENT PRIMARY KEY,
    PostID INT,
    FirstName VARCHAR(50) NOT NULL,
    LastName VARCHAR(50) NOT NULL,
    Gender ENUM('Male', 'Female', 'Other'),
    DateOfBirth DATE,
    Email VARCHAR(100) UNIQUE,
    PhoneNumber VARCHAR(20),
    Position VARCHAR(100),
    HireDate DATE,
    Salary DECIMAL(10, 2),
    Status VARCHAR(20),
    Department VARCHAR(100),
    Address TEXT,
    FOREIGN KEY (PostID) REFERENCES mk_post(PostID) ON DELETE SET NULL
);

CREATE TABLE mk_user (
    UserID INT AUTO_INCREMENT PRIMARY KEY,
    EmployeeID INT,
    UserName VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL,
    FOREIGN KEY (EmployeeID) REFERENCES mk_employees(EmployeeID) ON DELETE CASCADE
);

INSERT INTO mk_post (PostName) VALUES ('HR Manager'), ('Sales Representative'), ('Mechanic'), ('Accountant');
```
