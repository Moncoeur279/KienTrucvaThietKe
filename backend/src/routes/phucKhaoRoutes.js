const express = require("express");
const router = express.Router();
const phucKhaoController = require("../controllers/phucKhaoController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

// Tất cả route phúc khảo yêu cầu đăng nhập
router.use(verifyToken);

// Route dành cho sinh viên: tạo đơn phúc khảo, xem đơn của mình
router.post("/", requireRole("SinhVien", "Admin"), phucKhaoController.createPhucKhao);
router.get("/student/:mssv", requireRole("SinhVien", "Admin"), phucKhaoController.getPhucKhaoByStudent);

// Route dành cho giảng viên: xem đơn phúc khảo, xử lý đơn
router.get("/teacher/:maGV", requireRole("GiangVien", "Admin"), phucKhaoController.getPhucKhaoByTeacher);
router.put("/:maDon", requireRole("GiangVien", "Admin"), phucKhaoController.updatePhucKhao);

module.exports = router;
