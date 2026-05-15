const express = require("express");
const router = express.Router();
const TeacherController = require("../controllers/TeacherController");
const DiemController = require("../controllers/DiemController");
const { verifyToken, requireRole } = require("../middleware/authMiddleware");

router.use(verifyToken);
router.use(requireRole("GiangVien", "Admin"));

// Phase 6: Quản lý điểm (specific routes FIRST)
router.get("/my-classes", (req, res) => DiemController.getMyClasses(req, res));
router.get("/class/:maLopHP/students", (req, res) => DiemController.getStudentsInClass(req, res));
router.put("/class/:maLopHP/scores", (req, res) => DiemController.updateScores(req, res));
router.put("/class/:maLopHP/publish", (req, res) => DiemController.publishScores(req, res));
router.put("/class/:maLopHP/unpublish", (req, res) => DiemController.unpublishScores(req, res));

// Legacy routes
router.get("/subject/:maMH/tyle", (req, res) => TeacherController.getTyle(req, res));
router.put("/score/:id", (req, res) => TeacherController.updateScore(req, res));
router.put("/publish/:maLopHP", (req, res) => TeacherController.publish(req, res));

// Wildcard routes LAST (/:maGV matches anything)
router.get("/:maGV/subjects", (req, res) => TeacherController.getSubjects(req, res));
router.get("/:maGV/subject/:maMH/classes", (req, res) => TeacherController.getClassesBySubject(req, res));

module.exports = router;
