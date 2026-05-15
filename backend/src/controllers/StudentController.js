const StudentService = require("../services/StudentService");

class StudentController {
  async getScores(req, res) {
    try {
      const { mssv } = req.params;
      const data = await StudentService.getScores(mssv);

      if (!data) {
        return res.status(404).json({ message: "Không tìm thấy sinh viên" });
      }

      res.json(data);
    } catch (err) {
      console.error("Lỗi StudentController:", err);
      res.status(500).json({ message: err.message });
    }
  }
}

module.exports = new StudentController();
