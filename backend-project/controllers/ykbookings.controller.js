import db from '../config/db.js';

const getBookings = (req, res) => {
    const { scheduleID } = req.query;

    let sql = `
        SELECT b.*, u.username, s.routeName, s.departurePoint, s.destination, s.departureTime
        FROM yk_bookings b
        JOIN yk_users u ON u.userID = b.userID
        JOIN yk_schedules s ON s.scheduleID = b.scheduleID
    `;
    const values = [];

    if (scheduleID) {
        sql += ` WHERE b.scheduleID = ?`;
        values.push(scheduleID);
    }

    sql += ` ORDER BY b.bookingDate DESC`;

    db.query(sql, values, (err, result) => {
        if (err) {
            return res.status(500).json({
                message: "Failed to fetch bookings"
            });
        }

        res.status(200).json(result);
    });
};

const getBookedSeats = (req, res) => {
    const { scheduleID } = req.params;

    db.query(
        "SELECT seatNumber FROM yk_bookings WHERE scheduleID = ? ORDER BY seatNumber",
        [scheduleID],
        (err, result) => {
            if (err) {
                return res.status(500).json({ message: "Failed to fetch booked seats" });
            }

            res.status(200).json({
                data: result.map((row) => row.seatNumber),
            });
        }
    );
};



 const getBookingById = (req, res) => {

    let { id } = req.params;

    let sql = `
        SELECT * 
        FROM yk_bookings
        WHERE bookingID = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to fetch booking"
            });
        }

        if (result.length === 0) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json(result[0]);
    });
};



const createBooking = (req, res) => {

    let {
        scheduleID,
        passengerName,
        passengerGender,
        phone,
        seatNumber,
        paymentStatus,
        bookingDate
    } = req.body;

    if (
        !scheduleID ||
        !passengerName ||
        !passengerGender ||
        !phone ||
        !seatNumber
    ) {
        return res.status(400).json({
            message: "All fields are required"
        });
    }

    const userID = req.body.userID || req.session.user?.userID;

    if (!userID) {
        return res.status(401).json({ message: "Login before booking a ticket" });
    }

    const seatSql = `
        SELECT b.totalSeats, COUNT(booking.bookingID) AS reservedSeats
        FROM yk_schedules s
        JOIN yk_buses b ON b.BusId = s.busID
        LEFT JOIN yk_bookings booking ON booking.scheduleID = s.scheduleID
        WHERE s.scheduleID = ?
        GROUP BY s.scheduleID, b.totalSeats
    `;

    db.query(seatSql, [scheduleID], (seatErr, schedules) => {
        if (seatErr) {
            return res.status(500).json({ message: "Failed to check seat availability" });
        }

        const schedule = schedules[0];
        if (!schedule) {
            return res.status(404).json({ message: "Schedule not found" });
        }

        if (Number(seatNumber) < 1 || Number(seatNumber) > Number(schedule.totalSeats)) {
            return res.status(400).json({ message: "Invalid seat number for this bus" });
        }

        let sql = `
            INSERT INTO yk_bookings
            (
                scheduleID,
                userID,
                passengerName,
                passengerGender,
                phone,
                seatNumber,
                paymentStatus,
                bookingDate
            )
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        `;

        let values = [
            scheduleID,
            userID,
            passengerName,
            passengerGender,
            phone,
            seatNumber,
            paymentStatus || "Pending",
            bookingDate || new Date()
        ];

        db.query(sql, values, (err, result) => {

            if (err) {
                if (err.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({ message: "Seat already booked" });
                }
                return res.status(500).json({
                    message: "Failed to create booking"
                });
            }

            res.status(201).json({
                message: "Booking created successfully",
                bookingID: result.insertId
            });
        });
    });
};



 const updateBooking = (req, res) => {

    let { id } = req.params;

    let {
        scheduleID,
        userID,
        passengerName,
        passengerGender,
        phone,
        seatNumber,
        paymentStatus
    } = req.body;

    let sql = `
        UPDATE yk_bookings
        SET
            scheduleID = ?,
            userID = ?,
            passengerName = ?,
            passengerGender = ?,
            phone = ?,
            seatNumber = ?,
            paymentStatus = ?
        WHERE bookingID = ?
    `;

    let values = [
        scheduleID,
        userID,
        passengerName,
        passengerGender,
        phone,
        seatNumber,
        paymentStatus,
        id
    ];

    db.query(sql, values, (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to update booking"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking updated successfully"
        });
    });
};



 const deleteBooking = (req, res) => {

    let { id } = req.params;

    let sql = `
        DELETE FROM yk_bookings
        WHERE bookingID = ?
    `;

    db.query(sql, [id], (err, result) => {

        if (err) {
            return res.status(500).json({
                message: "Failed to delete booking"
            });
        }

        if (result.affectedRows === 0) {
            return res.status(404).json({
                message: "Booking not found"
            });
        }

        res.status(200).json({
            message: "Booking deleted successfully"
        });
    });
};

export {getBookings,getBookedSeats,getBookingById,createBooking,updateBooking,deleteBooking}
