const StudentRepository = require("../repository/StudentRepository");

class StudentService {
  async getScores(mssv) {
    try {
      const sinhVien = await StudentRepository.findByMSSV(mssv);

      if (!sinhVien) return null;

      // Chỉ trả điểm đã công bố cho sinh viên
      const published = sinhVien.Diems.filter(d => d.TrangThai === "DaCongBo");

      const getGPA4 = (letter) => {
        const map = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0 };
        return map[letter] ?? null;
      };

      const result = published.map((d) => ({
        maLopHP: d.maLopHP,
        hocKi: d.LopHP?.hocKy || d.LopHP?.hocKi || "-",
        namHoc: d.LopHP?.namHoc || "-",
        maMH: d.LopHP?.MonHoc?.maMH || "-",
        tenMH: d.LopHP?.MonHoc?.tenMH || "-",
        soTinChi: d.LopHP?.MonHoc?.soTinChi || 0,
        diemCC: d.diemCC ?? null,
        diemGK: d.diemGK ?? null,
        diemCK: d.diemCK ?? null,
        diemTB: d.diemTB ?? null,
        xepLoai: d.XepLoai ?? "-",
        diem4: getGPA4(d.XepLoai),
        trangThai: d.TrangThai ?? "ChuaCongBo",
      }));

      return {
        hoTen: sinhVien.hoTen,
        mssv: sinhVien.mssv,
        lop: sinhVien.lop,
        khoaHoc: sinhVien.khoaHoc,
        scores: result,
      };
    } catch (err) {
      console.error("❌ Lỗi StudentService:", err);
      throw err;
    }
  }
}

module.exports = new StudentService();
