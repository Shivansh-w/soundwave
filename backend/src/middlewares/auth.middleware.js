const jwt = require("jsonwebtoken");

async function authenticate(req, res, next) {
  const accessToken = req.cookies.access;
  if (!accessToken) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  try {
    const decoded = jwt.verify(accessToken, process.env.JWT_SECRET);
    if (typeof decoded !== "object" || !decoded.userId) {
      return res.status(403).json({ message: "Unauthorized" });
    }
    req.user = decoded;
    return next();
  } catch (error) {
    console.error(error);
    return res.status(401).json({ message: "Unauthorized" });
  }
}

async function authArtist(req, res, next) {
  const userRole = req.user?.role;
  if (userRole === "artist") {
    return next();
  }
  return res
    .status(403)
    .json({ message: "You don't have access to perform this action." });
}

module.exports = { authenticate, authArtist };
