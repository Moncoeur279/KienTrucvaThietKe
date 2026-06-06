const TeacherRepository = require("../repository/TeacherRepository");
const db = require("../models");

class TeacherService {
    async getSubjects(maGV) {
        return await TeacherRepository.getSubjectsByTeacher(maGV);
    }

    async getClassesBySubject(maGV, maMH) {
        return await TeacherRepository.getClassesBySubject(maGV, maMH);
    }

    async getStudents(maLopHP) {
        return await TeacherRepository.getStudentsByClass(maLopHP);
    }

    async updateScore(id, diemCC, diemGK, diemCK) {
        const diemRecord = await db.Diem.findByPk(id, { include: [db.LopHP] });
        if (!diemRecord || !diemRecord.LopHP) throw new Error("Không tìm thấy lớp học phần");

        const maMH = diemRecord.LopHP.maMH;

        const tyLe = await TeacherRepository.getTyLeByMaMH(maMH);
        if (!tyLe) throw new Error("Không tìm thấy tỷ lệ điểm cho môn học");

        const { tyLeCC, tyLeGK, tyLeCK } = tyLe;

        const diemTB = this.calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
        const xepLoai = this.getLetterGrade(diemTB);
        console.log("Dữ liệu gửi cập nhật:", { id, diemCC, diemGK, diemCK, diemTB, xepLoai, time: new Date() });

        return await TeacherRepository.updateScoreById(id, diemCC, diemGK, diemCK, diemTB, xepLoai);
    }

    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return (
            diemCC * tyLeCC +
            diemGK * tyLeGK +
            diemCK * tyLeCK
        );
    }

    classifyStudent(avg) {
        if (avg == null) return null;
        if (avg >= 8.5) return "Giỏi";
        if (avg >= 7) return "Khá";
        if (avg >= 5.5) return "Trung bình";
        if (avg >= 4) return "Yếu";
        return "Rớt";
    }

    async publish(maLopHP) {
        return await TeacherRepository.publishScores(maLopHP);
    }

    async getTyLeByMaMH(maMH) {
        return await TeacherRepository.getTyLeByMaMH(maMH);
    }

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

    getGPA4(letter) {
        const map = { A: 4.0, "B+": 3.5, B: 3.0, "C+": 2.5, C: 2.0, "D+": 1.5, D: 1.0, F: 0 };
        return map[letter] ?? null;
    }

    calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        if (diemCC == null || diemGK == null || diemCK == null) return null;
        return Math.round((diemCC * tyLeCC + diemGK * tyLeGK + diemCK * tyLeCK) * 100) / 100;
    }

    async getMyClasses(maGV) {
        const classes = await TeacherRepository.getClassesByTeacher(maGV);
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

    async getStudentsInClass(maLopHP, maGV, isSelfGVCheckNeeded = true) {
        const classInfo = await TeacherRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (isSelfGVCheckNeeded && classInfo.maGV !== maGV) {
            throw { status: 403, message: "Bạn không phụ trách lớp này." };
        }

        const tyLeCC = classInfo.MonHoc?.tyLeCC || 0;
        const tyLeGK = classInfo.MonHoc?.tyLeGK || 0;
        const tyLeCK = classInfo.MonHoc?.tyLeCK || 0;

        const scores = await TeacherRepository.getStudentsInClass(maLopHP);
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
        const classInfo = await TeacherRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        const tyLeCC = classInfo.MonHoc?.tyLeCC || 0;
        const tyLeGK = classInfo.MonHoc?.tyLeGK || 0;
        const tyLeCK = classInfo.MonHoc?.tyLeCK || 0;

        let updated = 0;
        for (const item of scoresArray) {
            const { mssv, diemCC, diemGK, diemCK } = item;

            if (diemCC !== undefined && diemCC !== null && (diemCC < 0 || diemCC > 10)) {
                throw { status: 400, message: "Điểm chuyên cần phải nằm trong khoảng từ 0 đến 10." };
            }
            if (diemGK !== undefined && diemGK !== null && (diemGK < 0 || diemGK > 10)) {
                throw { status: 400, message: "Điểm giữa kỳ phải nằm trong khoảng từ 0 đến 10." };
            }
            if (diemCK !== undefined && diemCK !== null && (diemCK < 0 || diemCK > 10)) {
                throw { status: 400, message: "Điểm cuối kỳ phải nằm trong khoảng từ 0 đến 10." };
            }

            const diemTB = this.calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
            const xepLoai = this.getLetterGrade(diemTB);

            const data = { NgayCapNhat: db.sequelize.literal('CURRENT_TIMESTAMP') };
            if (diemCC != null) data.diemCC = diemCC;
            if (diemGK != null) data.diemGK = diemGK;
            if (diemCK != null) data.diemCK = diemCK;
            if (diemTB != null) { data.diemTB = diemTB; data.XepLoai = xepLoai; }

            const [count] = await TeacherRepository.updateScoreByCompositeKey(mssv, maLopHP, data);
            updated += count;
        }

        return { message: `Đã cập nhật điểm cho ${updated} sinh viên.` };
    }

    async publishScores(maLopHP, maGV, publish = true) {
        const classInfo = await TeacherRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        const trangThai = publish ? "DaCongBo" : "ChuaCongBo";
        await TeacherRepository.updatePublishStatus(maLopHP, trangThai);
        return { message: publish ? "Đã công bố điểm." : "Đã hủy công bố điểm." };
    }
}

module.exports = new TeacherService();
