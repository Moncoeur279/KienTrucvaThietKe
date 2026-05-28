const express = require("express");
const router = express.Router();
const StudentController = require("../controllers/StudentController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

// Tất cả route sinh viên yêu cầu đăng nhập + vai trò SinhVien hoặc Admin
router.use(verifyToken);
router.use(requireRole("SinhVien", "Admin"));

// GET /api/student/curriculum
const CurriculumController = require("../controllers/CurriculumController");
router.get("/curriculum", (req, res) => CurriculumController.getStudentCurriculum(req, res));

// GET /api/student/:mssv/scores
router.get("/:mssv/scores", (req, res) => StudentController.getScores(req, res));

module.exports = router;
