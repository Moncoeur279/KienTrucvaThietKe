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
router.delete("/accounts/:id", (req, res) => AdminController.deleteAccount(req, res));
router.get("/classes", (req, res) => AdminController.getClasses(req, res));
router.get("/faculties", (req, res) => AdminController.getFaculties(req, res));

// === Môn học ===
router.get("/monhoc", (req, res) => MonHocController.getAll(req, res));
router.post("/monhoc", (req, res) => MonHocController.create(req, res));
router.put("/monhoc/:maMH", (req, res) => MonHocController.update(req, res));
router.delete("/monhoc/:maMH", (req, res) => MonHocController.delete(req, res));
router.post("/monhoc/:maMH/tienquyet", (req, res) => MonHocController.addPrerequisite(req, res));
router.delete("/monhoc/:maMH/tienquyet/:maMHTQ", (req, res) => MonHocController.removePrerequisite(req, res));

// === Lớp học phần ===
router.get("/lophp", (req, res) => LopHPController.getAll(req, res));
router.post("/lophp", (req, res) => LopHPController.create(req, res));
router.put("/lophp/:maLopHP", (req, res) => LopHPController.update(req, res));
router.delete("/lophp/:maLopHP", (req, res) => LopHPController.delete(req, res));
router.get("/lophp/:maLopHP/sinhvien", (req, res) => LopHPController.getStudentsInClass(req, res));

// === Danh sách GV/MH (cho dropdown) ===
router.get("/giangvien", (req, res) => LopHPController.getAllGiangVien(req, res));
router.get("/monhoc-list", (req, res) => LopHPController.getAllMonHoc(req, res));

// === Nhật ký hệ thống ===
router.get("/nhatky", (req, res) => LopHPController.getNhatKy(req, res));

// === Chương trình đào tạo ===
const CurriculumController = require("../controllers/CurriculumController");
router.get("/ctdt", (req, res) => CurriculumController.getAll(req, res));
router.get("/ctdt/subject-semesters", (req, res) => CurriculumController.getSubjectSemesters(req, res));
router.get("/ctdt/:id", (req, res) => CurriculumController.getDetail(req, res));
router.post("/ctdt", (req, res) => CurriculumController.create(req, res));
router.delete("/ctdt/:id", (req, res) => CurriculumController.delete(req, res));
router.post("/ctdt/:id/monhoc", (req, res) => CurriculumController.addSubject(req, res));
router.delete("/ctdt/:id/monhoc/:maMH", (req, res) => CurriculumController.removeSubject(req, res));

module.exports = router;
