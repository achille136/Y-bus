import express from 'express';
import session from 'express-session';
import cors from 'cors';
import './config/db.js';
import authRoutes from './routes/auth.routes.js';
import busRoutes from './routes/ykbuses.routes.js';
import scheduleRoutes from './routes/ykschedules.routes.js';
import bookingRoutes from './routes/ykbookings.routes.js';
import reportRoutes from './routes/ykreports.routes.js';
import { ensureDefaultAdmin } from './controllers/auth.controller.js';


const app = express();

app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
}));

app.use(
    session({
        secret: process.env.SESSION_SECRET || 'y-bus-session-secret',
        resave: false,
        saveUninitialized: false,
        cookie: {
            httpOnly: true,
            secure: false,
            maxAge: 1000 * 60 * 60 * 24,
            sameSite: 'lax',
        },
    })
);


app.use(express.json());

app.get('/', (req, res) => {
    res.json({ message: 'Y bus backend is running' });
});

app.use('/api/auth', authRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/schedules', scheduleRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reports', reportRoutes);

ensureDefaultAdmin();

const PORT = process.env.PORT || 7002;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
