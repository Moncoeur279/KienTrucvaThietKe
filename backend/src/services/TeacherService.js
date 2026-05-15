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

        const diemTB = this.calculateAverage(diemCC, diemGK, diemCK, tyLeCC, tyLeGK, tyLeCK);
        const xepLoai = this.classifyStudent(diemTB);
        console.log("Dữ liệu gửi cập nhật:", { id, diemCC, diemGK, diemCK, diemTB, xepLoai, time: new Date() });


        return await TeacherRepository.updateScore(id, diemCC, diemGK, diemCK, diemTB, xepLoai);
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
}

module.exports = new TeacherService();
