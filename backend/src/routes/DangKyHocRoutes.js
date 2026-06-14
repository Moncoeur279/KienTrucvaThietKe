const express = require("express");
const router = express.Router();
const ctrl = require("../controllers/DangKyHocController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken);

// === Đợt đăng ký ===
router.get("/dot/active", (req, res) => ctrl.getActiveDot(req, res));
router.get("/dot", requireRole("Admin"), (req, res) => ctrl.getAllDots(req, res));
router.get("/cohorts", requireRole("Admin"), (req, res) => ctrl.getCohorts(req, res));
router.post("/dot", requireRole("Admin"), (req, res) => ctrl.createDot(req, res));
router.put("/dot/:id", requireRole("Admin"), (req, res) => ctrl.updateDot(req, res));
router.delete("/dot/:id", requireRole("Admin"), (req, res) => ctrl.deleteDot(req, res));

// === Lớp học phần ===
router.get("/classes", (req, res) => ctrl.getAvailableClasses(req, res));

// === Đăng ký của sinh viên ===
router.get("/registered/:mssv", requireRole("SinhVien", "Admin"), (req, res) => ctrl.getRegisteredClasses(req, res));
router.post("/register", requireRole("SinhVien", "Admin"), (req, res) => ctrl.register(req, res));
router.delete("/unregister", requireRole("SinhVien", "Admin"), (req, res) => ctrl.unregister(req, res));

module.exports = router;
