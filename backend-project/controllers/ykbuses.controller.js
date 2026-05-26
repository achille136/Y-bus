import db from '../config/db.js';


let getBuses = (req, res)=> {
    db.query("SELECT * FROM yk_buses", (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error"
            })
        }
        res.status(200).json({
            message: "buses are retrieved well",
            data: rows
        })
    })
}


let addBus = (req,res)=> {
    const { plateNumber, totalSeats,busType } = req.body;
    if (!plateNumber || !totalSeats || !busType || Number(totalSeats) < 1) {
        return res.status(400).json({ message: "Plate number, bus type and valid total seats are required" });
    }

    db.query("INSERT INTO yk_buses (plateNumber,totalSeats,busType) VALUES (?,?,?)", [plateNumber, totalSeats,busType], (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Bus added successfully",
          
        })
    })
}


let updateBus = (req,res)=> {
    const { BusId } = req.params;
    const { plateNumber,totalSeats,busType } = req.body;
    if (!plateNumber || !totalSeats || !busType || Number(totalSeats) < 1) {
        return res.status(400).json({ message: "Plate number, bus type and valid total seats are required" });
    }

    db.query("UPDATE yk_buses SET plateNumber=?, totalSeats=? , busType=? WHERE BusId=?", [plateNumber,totalSeats,busType,BusId], (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Bus updated successfully"
        })
    })
}

let deleteBus = (req, res)=> {
    const { BusId } = req.params;
    db.query("DELETE FROM yk_buses WHERE BusId=?", [BusId], (err, rows)=> {
        if(err){
            return res.status(500).json({
                message: "Database error",
                error: err
            })
        }
        res.status(200).json({
            message: "Bus deleted successfully"
        })
    })
}


export { getBuses, addBus, updateBus, deleteBus }
