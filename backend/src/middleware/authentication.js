// backend/src/middleware/authentication.js
import jwt from "jsonwebtoken";

export function authenticateUser(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Authentication token is required." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // e.g. { id, email, ... } — match what your controllers expect
    return next();
  } catch {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}
