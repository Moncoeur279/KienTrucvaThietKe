const db = require("../models");

class StudentRepository {
  async findByMSSV(mssv) {
    const sinhVienInfo = await db.SinhVien.findOne({
      where: { mssv },
      attributes: ["mssv", "hoTen", "lop", "khoaHoc"],
      include: [
        {
          model: db.DangKyHoc,
          required: false,
          include: [
            {
              model: db.LopHP,
              attributes: ["maLopHP", "hocKy", "namHoc"],
              include: [
                {
                  model: db.MonHoc,
                  attributes: ["maMH", "tenMH", "soTinChi"],
                },
              ],
            },
          ],
        },
      ],
    });

    if (!sinhVienInfo) return null;

    const danhSachDiem = await db.Diem.findAll({
      where: { mssv },
    });
    const result = sinhVienInfo.toJSON();
    result.Diems = danhSachDiem || [];

    return result;
  }
}

module.exports = new StudentRepository();