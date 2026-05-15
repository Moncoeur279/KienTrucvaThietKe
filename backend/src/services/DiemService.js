const DiemRepository = require("../repository/DiemRepository");

class DiemService {
    // Quy đổi điểm chữ
    getLetterGrade(score) {
        if (score == null) return null;
        if (score >= 8.5) return "A";
        if (score >= 7.0) return "B+";
        if (score >= 5.5) return "B";
        if (score >= 4.0) return "C+";
        if (score >= 3.0) return "C";
        if (score >= 2.0) return "D+";
        if (score >= 1.0) return "D";
        return "F";
    }

    // Quy đổi điểm hệ 4
    getGPA4(letter) {
        const map = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0 };
        return map[letter] ?? null;
    }

    // Tính điểm tổng kết
    calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return Math.round((diemCC * tyLeCC + diemGK * tyLeGK + diemCK * tyLeCK) * 100) / 100;
    }

    async getMyClasses(maGV) {
        const classes = await DiemRepository.getClassesByTeacher(maGV);
        return classes.map(c => {
            const p = c.toJSON();
            return {
                maLopHP: p.maLopHP, maMH: p.maMH, maGV: p.maGV,
                tenMH: p.MonHoc?.tenMH, soTinChi: p.MonHoc?.soTinChi,
                tyLeCC: p.MonHoc?.tyLeCC, tyLeGK: p.MonHoc?.tyLeGK, tyLeCK: p.MonHoc?.tyLeCK,
                hocKy: p.hocKy, namHoc: p.namHoc, phongHoc: p.phongHoc,
                thu: p.thu, tietBatDau: p.tietBatDau, tietKetThuc: p.tietKetThuc,
                siSoHienTai: p.siSoHienTai, siSoToiDa: p.siSoToiDa,
            };
        });
    }

    async getStudentsInClass(maLopHP, maGV) {
        // Verify GV owns this class
        const classInfo = await DiemRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        const tyLeCC = classInfo.MonHoc?.tyLeCC || 0;
        const tyLeGK = classInfo.MonHoc?.tyLeGK || 0;
        const tyLeCK = classInfo.MonHoc?.tyLeCK || 0;

        const scores = await DiemRepository.getStudentsInClass(maLopHP);
        const students = scores.map(s => {
            const p = s.toJSON();
            const diemTB = this.calcFinal(p.diemCC, p.diemGK, p.diemCK, tyLeCC, tyLeGK, tyLeCK);
            const xepLoai = this.getLetterGrade(diemTB);
            return {
                mssv: p.mssv, hoTen: p.SinhVien?.hoTen, lop: p.SinhVien?.lop,
                diemCC: p.diemCC, diemGK: p.diemGK, diemCK: p.diemCK,
                diemTB, xepLoai, diem4: this.getGPA4(xepLoai),
                trangThai: p.TrangThai,
            };
        });

        return {
            classInfo: {
                maLopHP, tenMH: classInfo.MonHoc?.tenMH, soTinChi: classInfo.MonHoc?.soTinChi,
                tyLeCC, tyLeGK, tyLeCK,
                hocKy: classInfo.hocKy, namHoc: classInfo.namHoc,
                published: scores.length > 0 && scores.every(s => s.TrangThai === "DaCongBo"),
            },
            students,
        };
    }

    async updateScores(maLopHP, maGV, scoresArray) {
        const classInfo = await DiemRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        const tyLeCC = classInfo.MonHoc?.tyLeCC || 0;
        const tyLeGK = classInfo.MonHoc?.tyLeGK || 0;
        const tyLeCK = classInfo.MonHoc?.tyLeCK || 0;

        let updated = 0;
        for (const item of scoresArray) {
            const { mssv, diemCC, diemGK, diemCK } = item;
            const diemTB = this.calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
            const xepLoai = this.getLetterGrade(diemTB);

            const data = { NgayCapNhat: new Date() };
            if (diemCC != null) data.diemCC = diemCC;
            if (diemGK != null) data.diemGK = diemGK;
            if (diemCK != null) data.diemCK = diemCK;
            if (diemTB != null) { data.diemTB = diemTB; data.XepLoai = xepLoai; }

            const [count] = await DiemRepository.updateScore(mssv, maLopHP, data);
            updated += count;
        }

        return { message: `Đã cập nhật điểm cho ${updated} sinh viên.` };
    }

    async publishScores(maLopHP, maGV, publish = true) {
        const classInfo = await DiemRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        const trangThai = publish ? "DaCongBo" : "ChuaCongBo";
        await DiemRepository.updatePublishStatus(maLopHP, trangThai);
        return { message: publish ? "Đã công bố điểm." : "Đã hủy công bố điểm." };
    }
}

module.exports = new DiemService();
