-- Create Database
CREATE DATABASE IF NOT EXISTS Ybus;
USE Ybus;


CREATE TABLE yk_users (
    userID INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    userRole ENUM('Admin', 'Customer', 'Driver') NOT NULL DEFAULT 'Customer'
);

CREATE TABLE yk_buses (
    BusId INT AUTO_INCREMENT PRIMARY KEY,
    plateNumber VARCHAR(20) NOT NULL UNIQUE,
    totalSeats INT NOT NULL,
    busType VARCHAR(50) NOT NULL
);

CREATE TABLE yk_schedules (
    scheduleID INT AUTO_INCREMENT PRIMARY KEY,
    busID INT NOT NULL,
    routeName VARCHAR(100) NOT NULL,
    departurePoint VARCHAR(100) NOT NULL,
    destination VARCHAR(100) NOT NULL,
    departureTime DATETIME NOT NULL,
    estimatedArrivalTime DATETIME NOT NULL,
    ticketPrice DECIMAL(10,2) NOT NULL,
    scheduleStatus ENUM('Pending', 'Active', 'Completed', 'Cancelled') 
        DEFAULT 'Pending',

    CONSTRAINT fk_schedule_bus
        FOREIGN KEY (busID)
        REFERENCES yk_buses(BusId)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);


CREATE TABLE yk_bookings (
    bookingID INT AUTO_INCREMENT PRIMARY KEY,
    scheduleID INT NOT NULL,
    userID INT NOT NULL,
    passengerName VARCHAR(100) NOT NULL,
    passengerGender ENUM('Male', 'Female') NOT NULL,
    phone VARCHAR(20) NOT NULL,
    seatNumber INT NOT NULL,
    paymentStatus ENUM('Pending', 'Paid', 'Failed') 
        DEFAULT 'Pending',
    bookingDate TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE KEY unique_schedule_seat (scheduleID, seatNumber),

    CONSTRAINT fk_booking_schedule
        FOREIGN KEY (scheduleID)
        REFERENCES yk_schedules(scheduleID)
        ON DELETE CASCADE
        ON UPDATE CASCADE,

    CONSTRAINT fk_booking_user
        FOREIGN KEY (userID)
        REFERENCES yk_users(userID)
        ON DELETE CASCADE
        ON UPDATE CASCADE
);
