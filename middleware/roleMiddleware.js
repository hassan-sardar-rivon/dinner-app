const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as an admin' });
    }
};

// Middleware to check if user is a club member
const clubMember = (req, res, next) => {
    if (req.user && req.user.role === 'club_member') {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized as a club member' });
    }
};

// Middleware to check if user is admin OR club member
const adminOrClubMember = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'club_member')) {
        next();
    } else {
        res.status(401).json({ message: 'Not authorized' });
    }
};

module.exports = { admin, clubMember, adminOrClubMember };
