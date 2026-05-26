import db from '../config/db.js';

const getPassengerReport = (req, res) => {
    const { scheduleID } = req.query;

    let sql = `
        SELECT
            s.scheduleID,
            s.routeName,
            s.departurePoint,
            s.destination,
            s.departureTime,
            s.estimatedArrivalTime,
            s.ticketPrice,
            s.scheduleStatus,
            b.BusId,
            b.plateNumber,
            b.totalSeats,
            bk.bookingID,
            bk.passengerName,
            bk.passengerGender,
            bk.phone,
            bk.seatNumber,
            bk.paymentStatus,
            bk.bookingDate,
            u.username
        FROM yk_bookings bk
        JOIN yk_schedules s ON s.scheduleID = bk.scheduleID
        JOIN yk_buses b ON b.BusId = s.busID
        JOIN yk_users u ON u.userID = bk.userID
    `;
    const values = [];

    if (scheduleID) {
        sql += ` WHERE s.scheduleID = ?`;
        values.push(scheduleID);
    }

    sql += ` ORDER BY s.departureTime DESC, bk.seatNumber ASC`;

    db.query(sql, values, (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Failed to fetch passenger report", error: err });
        }

        const schedules = [];
        const bySchedule = new Map();

        rows.forEach((row) => {
            if (!bySchedule.has(row.scheduleID)) {
                const item = {
                    scheduleID: row.scheduleID,
                    routeName: row.routeName,
                    departurePoint: row.departurePoint,
                    destination: row.destination,
                    departureTime: row.departureTime,
                    estimatedArrivalTime: row.estimatedArrivalTime,
                    ticketPrice: row.ticketPrice,
                    scheduleStatus: row.scheduleStatus,
                    bus: {
                        BusId: row.BusId,
                        plateNumber: row.plateNumber,
                        totalSeats: row.totalSeats,
                    },
                    totalPassengers: 0,
                    passengers: [],
                };
                bySchedule.set(row.scheduleID, item);
                schedules.push(item);
            }

            const schedule = bySchedule.get(row.scheduleID);
            schedule.passengers.push({
                bookingID: row.bookingID,
                passengerName: row.passengerName,
                passengerGender: row.passengerGender,
                phone: row.phone,
                seatNumber: row.seatNumber,
                paymentStatus: row.paymentStatus,
                bookingDate: row.bookingDate,
                username: row.username,
            });
            schedule.totalPassengers = schedule.passengers.length;
        });

        res.status(200).json({ data: schedules });
    });
};

export { getPassengerReport };
