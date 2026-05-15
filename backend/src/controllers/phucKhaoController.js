const phucKhaoService = require("../services/phucKhaoService");

exports.createPhucKhao = async (req, res) => {
  try {
    const result = await phucKhaoService.createPhucKhao(req.body);
    res.status(201).json({ message: "Gửi đơn phúc khảo thành công!", data: result });
  } catch (error) {
    console.error("Lỗi khi tạo phiếu phúc khảo:", error);
    res.status(400).json({ message: error.message });
  }
};

exports.getPhucKhaoByTeacher = async (req, res) => {
  try {
    const { maGV } = req.params;
    const list = await phucKhaoService.getPhucKhaoByTeacher(maGV);
    res.json(list);
  } catch (err) {
    console.error("Lỗi lấy danh sách phúc khảo GV:", err);
    res.status(500).json({ error: "Lỗi server" });
  }
};

exports.updatePhucKhao = async (req, res) => {
  try {
    const { maDon } = req.params;
    const result = await phucKhaoService.updatePhucKhao(maDon, req.body);
    res.json({
      message: "Cập nhật phúc khảo thành công!",
      data: result,
    });
  } catch (error) {
    console.error("Lỗi cập nhật phúc khảo:", error);
    res.status(500).json({
      message: "Lỗi cập nhật phúc khảo",
      error: error.message,
    });
  }
};

exports.getPhucKhaoByStudent = async (req, res) => {
  try {
    const { mssv } = req.params;
    const list = await phucKhaoService.getPhucKhaoByStudent(mssv);
    res.json(list);
  } catch (error) {
    console.error("Lỗi lấy danh sách phúc khảo SV:", error);
    res.status(500).json({ message: "Lỗi server" });
  }
};

