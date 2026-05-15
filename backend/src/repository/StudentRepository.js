const db = require("../models");

class StudentRepository {
  async findByMSSV(mssv) {
    return await db.SinhVien.findOne({
      where: { mssv },
      attributes: ["mssv", "hoTen", "lop", "khoaHoc"],
      include: [
        {
          model: db.Diem,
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
  }
}
module.exports = new StudentRepository();
