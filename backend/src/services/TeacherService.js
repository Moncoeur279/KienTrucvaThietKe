const TeacherRepository = require("../repository/TeacherRepository");
const db = require("../models");
const GradingStrategyFactory = require("./gradingStrategies/GradingStrategyFactory");

class TeacherService {
    async getStudents(maLopHP) {
        return await TeacherRepository.getStudentsByClass(maLopHP);
    }

    async updateScore(id, diemCC, diemGK, diemCK) {
        const diemRecord = await db.Diem.findByPk(id, {
            include: [{
                model: db.LopHP,
                include: [db.MonHoc]
            }]
        });
        if (!diemRecord || !diemRecord.LopHP || !diemRecord.LopHP.MonHoc) {
            throw new Error("Không tìm thấy lớp học phần hoặc môn học");
        }

        const monHoc = diemRecord.LopHP.MonHoc;
        const maMH = monHoc.maMH;
        const maNganh = monHoc.maNganh;
        const { tyLeCC, tyLeGK, tyLeCK } = monHoc;

        const strategy = GradingStrategyFactory.getStrategy(maMH, maNganh);
        const diemTB = strategy.calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
        const xepLoai = strategy.getLetterGrade(diemTB, { diemCC, diemGK, diemCK });

        return await TeacherRepository.updateScoreById(id, diemCC, diemGK, diemCK, diemTB, xepLoai);
    }

    calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        const strategy = GradingStrategyFactory.getStrategy();
        return strategy.calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
    }

    classifyStudent(avg) {
        const strategy = GradingStrategyFactory.getStrategy();
        return strategy.getGradeLabel(avg);
    }

    async publish(maLopHP) {
        return await TeacherRepository.publishScores(maLopHP);
    }

    async getTyLeByMaMH(maMH) {
        return await TeacherRepository.getTyLeByMaMH(maMH);
    }

    getLetterGrade(score) {
        const strategy = GradingStrategyFactory.getStrategy();
        return strategy.getLetterGrade(score);
    }

    getGPA4(letter) {
        const strategy = GradingStrategyFactory.getStrategy();
        return strategy.getGPA4(letter);
    }

    calcFinal(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK) {
        const strategy = GradingStrategyFactory.getStrategy();
        return strategy.calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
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
        const maMH = classInfo.MonHoc?.maMH;
        const maNganh = classInfo.MonHoc?.maNganh;

        const strategy = GradingStrategyFactory.getStrategy(maMH, maNganh);

        const scores = await TeacherRepository.getStudentsInClass(maLopHP);
        const students = scores.map(s => {
            const p = s.toJSON();
            const diemTB = strategy.calculateAverage(p.diemCC, p.diemGK, p.diemCK, tyLeCC, tyLeGK, tyLeCK);
            const xepLoai = strategy.getLetterGrade(diemTB, { diemCC: p.diemCC, diemGK: p.diemGK, diemCK: p.diemCK });
            return {
                mssv: p.mssv, hoTen: p.SinhVien?.hoTen, lop: p.SinhVien?.lop,
                diemCC: p.diemCC, diemGK: p.diemGK, diemCK: p.diemCK,
                diemTB, xepLoai, diem4: strategy.getGPA4(xepLoai),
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
        const maMH = classInfo.MonHoc?.maMH;
        const maNganh = classInfo.MonHoc?.maNganh;

        const strategy = GradingStrategyFactory.getStrategy(maMH, maNganh);

        // Validate toàn bộ trước khi ghi DB để tránh rollback một phần
        for (const item of scoresArray) {
            const { diemCC, diemGK, diemCK } = item;
            if (diemCC !== undefined && diemCC !== null && (diemCC < 0 || diemCC > 10)) {
                throw { status: 400, message: "Điểm chuyên cần phải nằm trong khoảng từ 0 đến 10." };
            }
            if (diemGK !== undefined && diemGK !== null && (diemGK < 0 || diemGK > 10)) {
                throw { status: 400, message: "Điểm giữa kỳ phải nằm trong khoảng từ 0 đến 10." };
            }
            if (diemCK !== undefined && diemCK !== null && (diemCK < 0 || diemCK > 10)) {
                throw { status: 400, message: "Điểm cuối kỳ phải nằm trong khoảng từ 0 đến 10." };
            }
        }

        // Bọc toàn bộ ghi DB trong transaction: hoặc tất cả thành công, hoặc rollback hết
        return await db.sequelize.transaction(async (transaction) => {
            let updated = 0;
            for (const item of scoresArray) {
                const { mssv, diemCC, diemGK, diemCK } = item;

                const diemTB = strategy.calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
                const xepLoai = strategy.getLetterGrade(diemTB, { diemCC, diemGK, diemCK });

                const data = { NgayCapNhat: db.sequelize.literal('CURRENT_TIMESTAMP') };
                if (diemCC != null) data.diemCC = diemCC;
                if (diemGK != null) data.diemGK = diemGK;
                if (diemCK != null) data.diemCK = diemCK;
                if (diemTB != null) { data.diemTB = diemTB; data.XepLoai = xepLoai; }

                const [count] = await TeacherRepository.updateScoreByCompositeKey(mssv, maLopHP, data, transaction);
                updated += count;
            }

            return { message: "Đã cập nhật điểm thành công." };
        });
    }

    async publishScores(maLopHP, maGV, publish = true) {
        const classInfo = await TeacherRepository.getClassInfo(maLopHP);
        if (!classInfo) throw { status: 404, message: "Không tìm thấy lớp HP." };
        if (classInfo.maGV !== maGV) throw { status: 403, message: "Bạn không phụ trách lớp này." };

        if (!publish) {
            throw { status: 400, message: "Không thể hủy công bố điểm đã công bố, vui lòng liên hệ phòng giáo vụ." };
        }

        // Kiểm tra xem đã nhập đầy đủ điểm cho toàn bộ sinh viên trong lớp chưa
        const students = await TeacherRepository.getStudentsByClass(maLopHP);
        if (students.length === 0) {
            throw { status: 400, message: "Lớp học phần chưa có sinh viên đăng ký học." };
        }

        let missingCount = 0;
        for (const reg of students) {
            const d = reg.DiemSinhVien;
            if (!d || d.diemCC === null || d.diemGK === null || d.diemCK === null) {
                missingCount++;
            }
        }

        if (missingCount > 0) {
            throw { status: 400, message: `Không thể công bố. Hiện còn ${missingCount} sinh viên chưa được nhập đầy đủ điểm.` };
        }

        const trangThai = "DaCongBo";
        await TeacherRepository.updatePublishStatus(maLopHP, trangThai);
        return {
            message: publish ? "Đã công bố điểm." : "Đã hủy công bố điểm.",
            classInfo: {
                maLopHP: classInfo.maLopHP,
                tenMH: classInfo.MonHoc?.tenMH,
                hocKy: classInfo.hocKy,
                namHoc: classInfo.namHoc,
                hoTenGV: classInfo.GiangVien?.hoTen
            }
        };
    }
}

module.exports = new TeacherService();
