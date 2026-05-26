import db from '../config/db.js';

let getSchedules = (req, res)=> {
    const sql = `
        SELECT s.*, b.plateNumber, b.totalSeats,
            (
                SELECT COUNT(*)
                FROM yk_bookings bk
                WHERE bk.scheduleID = s.scheduleID
            ) AS reservedSeats
        FROM yk_schedules s
        JOIN yk_buses b ON b.BusId = s.busID
        ORDER BY s.departureTime ASC
    `;

    db.query(sql, (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error"
            })
        }
        res.status(200).json({
            message: "Routes are retrieved well",
            data: rows
        })
    })
}

let getRoutes = (req, res)=> {
    db.query(
        "SELECT DISTINCT routeName, departurePoint, destination, ticketPrice FROM yk_schedules ORDER BY departurePoint, destination",
        (err, rows)=> {
            if(err){
                return res.status(500).json({ message: "Database error" })
            }
            res.status(200).json({
                message: "Routes are retrieved well",
                data: rows
            })
        }
    )
}

let getAvailableSchedules = (req, res)=> {
    const { departurePoint, destination, departureDate } = req.query;

    if (!departurePoint || !destination || !departureDate) {
        return res.status(400).json({ message: "Departure point, destination and date are required" });
    }

    const sql = `
        SELECT s.*, b.plateNumber, b.totalSeats,
            (
                SELECT COUNT(*)
                FROM yk_bookings bk
                WHERE bk.scheduleID = s.scheduleID
            ) AS reservedSeats
        FROM yk_schedules s
        JOIN yk_buses b ON b.BusId = s.busID
        WHERE s.departurePoint = ?
            AND s.destination = ?
            AND DATE(s.departureTime) = ?
            AND s.scheduleStatus IN ('Pending', 'Active')
            AND (
                SELECT COUNT(*)
                FROM yk_bookings bk
                WHERE bk.scheduleID = s.scheduleID
            ) < b.totalSeats
        ORDER BY s.departureTime ASC
    `;

    db.query(sql, [departurePoint, destination, departureDate], (err, rows)=> {
        if(err){
            return res.status(500).json({ message: "Database error", error: err })
        }
        res.status(200).json({ message: "Available schedules retrieved well", data: rows })
    })
}

let addSchedules = (req,res)=> {
    const { busID,routeName,departurePoint,destination,departureTime,estimatedArrivalTime,ticketPrice,scheduleStatus } = req.body;

    if (!busID || !routeName || !departurePoint || !destination || !departureTime || !estimatedArrivalTime || !ticketPrice) {
        return res.status(400).json({ message: "All schedule fields are required" });
    }

    const status = scheduleStatus || 'Pending';
    db.query(
        "INSERT INTO yk_schedules (busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, scheduleStatus) VALUES (?,?,?,?,?,?,?,?)",
        [busID, routeName, departurePoint, destination, departureTime, estimatedArrivalTime, ticketPrice, status],
        (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Schedule added successfully",
           
        })
    })
}


let updateSchedule = (req,res)=> {
    const { scheduleID } = req.params;
    const {busID,routeName,departurePoint,destination,departureTime,estimatedArrivalTime,ticketPrice,scheduleStatus} = req.body;
    db.query("UPDATE yk_schedules SET busID=?,routeName=?,departurePoint=?,destination=?, departureTime=?,estimatedArrivalTime=?,ticketPrice=?,scheduleStatus=? WHERE scheduleID=?", [ busID,routeName,departurePoint,destination,departureTime,estimatedArrivalTime,ticketPrice,scheduleStatus,scheduleID ], (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Schedule updated successfully"
        })
    })
}

let deleteSchedule = (req, res)=> {
    const { scheduleID } = req.params;
    db.query("DELETE FROM yk_schedules WHERE scheduleID=?", [scheduleID], (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Schedule deleted successfully"
        })
    })
}


export { getSchedules,getRoutes,getAvailableSchedules,addSchedules,updateSchedule,deleteSchedule} 
