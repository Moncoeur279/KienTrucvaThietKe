const express = require("express");
const router = express.Router();
const AdminController = require("../controllers/AdminController");
const MonHocController = require("../controllers/MonHocController");
const LopHPController = require("../controllers/LopHPController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

// Tất cả route admin yêu cầu đăng nhập + vai trò Admin
router.use(verifyToken);
router.use(requireRole("Admin"));

// === Tài khoản ===
router.get("/accounts", (req, res) => AdminController.getAllAccounts(req, res));
router.post("/accounts", (req, res) => AdminController.createAccount(req, res));
router.put("/accounts/:id", (req, res) => AdminController.updateAccount(req, res));
router.put("/accounts/:id/status", (req, res) => AdminController.toggleStatus(req, res));
router.put("/accounts/:id/reset-password", (req, res) => AdminController.resetPassword(req, res));

// === Môn học ===
router.get("/monhoc", (req, res) => MonHocController.getAll(req, res));
router.post("/monhoc", (req, res) => MonHocController.create(req, res));
router.put("/monhoc/:maMH", (req, res) => MonHocController.update(req, res));
router.post("/monhoc/:maMH/tienquyet", (req, res) => MonHocController.addPrerequisite(req, res));
router.delete("/monhoc/:maMH/tienquyet/:maMHTQ", (req, res) => MonHocController.removePrerequisite(req, res));

// === Lớp học phần ===
router.get("/lophp", (req, res) => LopHPController.getAll(req, res));
router.post("/lophp", (req, res) => LopHPController.create(req, res));
router.put("/lophp/:maLopHP", (req, res) => LopHPController.update(req, res));

// === Danh sách GV/MH (cho dropdown) ===
router.get("/giangvien", (req, res) => LopHPController.getAllGiangVien(req, res));
router.get("/monhoc-list", (req, res) => LopHPController.getAllMonHoc(req, res));

// === Nhật ký hệ thống ===
router.get("/nhatky", (req, res) => LopHPController.getNhatKy(req, res));

module.exports = router;
