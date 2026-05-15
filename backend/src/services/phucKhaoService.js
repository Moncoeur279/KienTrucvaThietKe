const db = require("../models");
const PhucKhaoRepository = require("../repository/phucKhaoRepository");

class PhucKhaoService {
  async createPhucKhao({ mssv, hocKy, namHoc, monHoc, phanDiem, lyDo }) {
    try {
      const diem = await db.Diem.findOne({
        include: [
          {
            model: db.LopHP,
            where: { hocKi: hocKy, namHoc },
            include: [{ model: db.MonHoc, where: { tenMH: monHoc } }],
          },
        ],
        where: { mssv, TrangThai: "DaCongBo" },
      });

      if (
        (phanDiem === "Chuyên cần" && diem.diemCC == null) ||
        (phanDiem === "Giữa kỳ" && diem.diemGK == null) ||
        (phanDiem === "Cuối kỳ" && diem.diemCK == null)
      ) {
        throw new Error("Chưa có điểm ở phần được chọn, không thể phúc khảo.");
      }

      return await PhucKhaoRepository.createPhucKhao({
        maDiem: diem.id,
        mssv,
        phanDiem,
        lyDo,
      });
    } catch (error) {
      console.error("Lỗi khi tạo phiếu phúc khảo:", error);
      throw error;
    }
  }

  async getPhucKhaoByTeacher(maGV) {
    return await PhucKhaoRepository.getPhucKhaoByTeacher(maGV);
  }

  async updatePhucKhao(maDon, { TrangThai, PhanHoiGV }) {
    return await PhucKhaoRepository.updatePhucKhao(maDon, {
      TrangThai,
      PhanHoiGV,
    });
  }

  async getPhucKhaoByStudent(mssv) {
    return await PhucKhaoRepository.getPhucKhaoByStudent(mssv);
  }
}

module.exports = new PhucKhaoService();
