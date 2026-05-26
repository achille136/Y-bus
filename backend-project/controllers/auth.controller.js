import db from '../config/db.js';
import bcrypt from 'bcryptjs';

const safeUser = (user) => {
    const { password, ...rest } = user;
    return rest;
};

const createUser = async ({ username, password, userRole }) => {
    const hashedPassword = await bcrypt.hash(password, 10);

    return new Promise((resolve, reject) => {
        db.query(
            "INSERT INTO yk_users (username, password, userRole) VALUES (?, ?, ?)",
            [username, hashedPassword, userRole],
            (err, result) => {
                if (err) reject(err);
                else resolve(result);
            }
        );
    });
};

const register = async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Please provide all credentials" });
    }

    try {
        const result = await createUser({
            username,
            password,
            userRole: 'Customer',
        });

        return res.status(201).json({
            message: "Customer account created successfully",
            userID: result.insertId,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "user already exists" });
        }
        return res.status(500).json({ message: "Server error", error });
    }
};

const createDriver = async (req, res) => {
    const { username, password } = req.body;

    if (!req.session.user || req.session.user.userRole !== 'Admin') {
        return res.status(403).json({ message: "Only admin can create drivers" });
    }

    if (!username || !password) {
        return res.status(400).json({ message: "Please provide all credentials" });
    }

    try {
        const result = await createUser({
            username,
            password,
            userRole: 'Driver',
        });

        return res.status(201).json({
            message: "Driver account created successfully",
            userID: result.insertId,
        });
    } catch (error) {
        if (error.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ message: "User already exists" });
        }
        return res.status(500).json({ message: "Server error", error });
    }
};

const ensureDefaultAdmin = async () => {
    const username = process.env.DEFAULT_ADMIN_USERNAME || 'admin';
    const password = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';

    db.query("SELECT userID FROM yk_users WHERE userRole = 'Admin' LIMIT 1", async (err, rows) => {
        if (err) {
            console.log('Could not check default admin');
            return;
        }

        if (rows.length) return;

        try {
            await createUser({
                username,
                password,
                userRole: 'Admin',
            });
            console.log(`Default admin ready: ${username} / ${password}`);
        } catch (error) {
            console.log('Could not create default admin');
        }
    });
};

const login = (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ message: "Username and password are required" });
    }

    db.query("SELECT * FROM yk_users WHERE username = ?", [username], async (err, rows) => {
        if (err) {
            return res.status(500).json({ message: "Database error", error: err });
        }

        const user = rows[0];
        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        const match = await bcrypt.compare(password, user.password || '');
        if (!match) {
            return res.status(401).json({ message: "Invalid password" });
        }

        req.session.user = safeUser(user);
        return res.json({ message: "Login successful", user: req.session.user });
    });
};

const logout = (req, res) => {
    req.session.destroy(() => {
        res.clearCookie('connect.sid');
        return res.json({ message: "Logout successful" });
    });
};

const me = (req, res) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }

    return res.json({ user: req.session.user });
};

export { register, createDriver, login, logout, me, ensureDefaultAdmin };
