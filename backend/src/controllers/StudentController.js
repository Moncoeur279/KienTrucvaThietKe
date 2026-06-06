const StudentService = require("../services/StudentService");

class StudentController {
  async getScores(req, res) {
    try {
      const { mssv } = req.params;
      
      // Kiểm tra bảo mật: Sinh viên chỉ được xem điểm của chính mình
      if (req.user && req.user.vaiTro === "SinhVien" && req.user.mssv !== mssv) {
        return res.status(403).json({ message: "Bạn không có quyền xem điểm của sinh viên khác." });
      }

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
