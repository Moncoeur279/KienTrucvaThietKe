const SchedulingRule = require("./SchedulingRule");
const LopHPRepository = require("../../repository/LopHPRepository");

class RoomConflictRule extends SchedulingRule {
    async validate(data, excludeMaLopHP) {
        const { hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc } = data;

        if (phongHoc && thu && tietBatDau && tietKetThuc && hocKy && namHoc) {
            const conflictRoom = await LopHPRepository.findConflictRoom({
                hocKy, namHoc, phongHoc, thu, tietBatDau, tietKetThuc, excludeMaLopHP
            });
            if (conflictRoom) {
                throw {
                    status: 400,
                    message: `Trùng lịch phòng học: Phòng ${phongHoc} đã được xếp cho lớp ${conflictRoom.maLopHP} (${conflictRoom.maMH}) vào Thứ ${thu}, Tiết ${conflictRoom.tietBatDau}-${conflictRoom.tietKetThuc} cùng học kỳ.`
                };
            }
        }
    }
}

module.exports = RoomConflictRule;
