const requireAuth = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }

    next();
};

const requireAdmin = (req, res, next) => {
    if (!req.session.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }

    if (req.session.user.userRole !== 'Admin') {
        return res.status(403).json({ message: "Admin access required" });
    }

    next();
};

export { requireAuth, requireAdmin };
