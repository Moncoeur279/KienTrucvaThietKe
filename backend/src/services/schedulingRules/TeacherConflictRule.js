const SchedulingRule = require("./SchedulingRule");
const LopHPRepository = require("../../repository/LopHPRepository");

class TeacherConflictRule extends SchedulingRule {
    async validate(data, excludeMaLopHP, transaction = null) {
        const { hocKy, namHoc, maGV, thu, tietBatDau, tietKetThuc } = data;

        if (maGV && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictTeacher = await LopHPRepository.findConflictTeacher({
                hocKy, namHoc, maGV, thu, tietBatDau, tietKetThuc, excludeMaLopHP
            }, transaction);
            if (conflictTeacher) {
                throw {
                    status: 400,
                    message: `Trùng lịch giảng viên: Giảng viên đã được xếp cho lớp ${conflictTeacher.maLopHP} (${conflictTeacher.maMH}) vào Thứ ${thu}, Tiết ${conflictTeacher.tietBatDau}-${conflictTeacher.tietKetThuc} cùng học kỳ.`
                };
            }
        }
    }
}

module.exports = TeacherConflictRule;
