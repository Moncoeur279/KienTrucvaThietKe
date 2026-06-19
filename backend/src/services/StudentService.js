const StudentRepository = require("../repository/StudentRepository");
const GradingStrategyFactory = require("./gradingStrategies/GradingStrategyFactory");

class StudentService {
  async getScores(mssv) {
    try {
      const sinhVien = await StudentRepository.findByMSSV(mssv);

      if (!sinhVien) return null;

      const diemDaCongBoMap = new Map();
      if (sinhVien.Diems) {
        sinhVien.Diems.forEach((d) => {
          if (d.TrangThai === "DaCongBo") {
            diemDaCongBoMap.set(d.maLopHP, d);
          }
        });
      }

      const danhSachDangKy = sinhVien.DangKyHocs || [];
      
      const result = danhSachDangKy.map((dk) => {
        const lopHP = dk.LopHP;
        const monHoc = lopHP?.MonHoc;
        const strategy = GradingStrategyFactory.getStrategy(monHoc?.maMH, sinhVien.maNganh);
       
        const diemCoSan = diemDaCongBoMap.get(dk.maLopHP);

        return {
          maLopHP: dk.maLopHP,
          hocKi: lopHP?.hocKy || lopHP?.hocKi || "-",
          namHoc: lopHP?.namHoc || "-",
          maMH: monHoc?.maMH || "-",
          tenMH: monHoc?.tenMH || "-",
          soTinChi: monHoc?.soTinChi || 0,
          diemCC: diemCoSan ? (diemCoSan.diemCC ?? null) : null,
          diemGK: diemCoSan ? (diemCoSan.diemGK ?? null) : null,
          diemCK: diemCoSan ? (diemCoSan.diemCK ?? null) : null,
          diemTB: diemCoSan ? (diemCoSan.diemTB ?? null) : null,
          xepLoai: diemCoSan ? (diemCoSan.XepLoai || "-") : "-",
          diem4: diemCoSan ? strategy.getGPA4(diemCoSan.XepLoai) : null,
          trangThai: diemCoSan ? "DaCongBo" : "ChuaCongBo",
        };
      });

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