const express = require("express");
const router = express.Router();
const AuthController = require("../controllers/AuthController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.post("/login", (req, res) => AuthController.login(req, res));
router.get("/me", verifyToken, (req, res) => AuthController.getMe(req, res));
router.put("/change-password", verifyToken, (req, res) => AuthController.changePassword(req, res));
router.get("/dashboard", verifyToken, requireRole("Admin"), (req, res) => AuthController.getDashboardStats(req, res));

module.exports = router;
