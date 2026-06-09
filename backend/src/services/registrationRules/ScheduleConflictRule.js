const RegistrationRule = require("./RegistrationRule");
const DangKyHocRepository = require("../../repository/DangKyHocRepository");

class ScheduleConflictRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = context.lopHP;
        const activeDot = context.activeDot;
        if (lopHP && activeDot) {
            const registered = await DangKyHocRepository.getRegisteredClasses(
                mssv, activeDot.hocKy, activeDot.namHoc, context.transaction
            );
            context.registered = registered;

            if (lopHP.thu && lopHP.tietBatDau && lopHP.tietKetThuc) {
                for (const reg of registered) {
                    const regLHP = reg.LopHP;
                    if (regLHP && regLHP.thu === lopHP.thu && regLHP.tietBatDau && regLHP.tietKetThuc) {
                        if (lopHP.tietBatDau <= regLHP.tietKetThuc && lopHP.tietKetThuc >= regLHP.tietBatDau) {
                            throw {
                                status: 400,
                                message: `Trùng lịch học: Lớp này trùng lịch với lớp ${regLHP.maLopHP} (${regLHP.MonHoc?.tenMH || regLHP.maMH}) vào Thứ ${lopHP.thu}, Tiết ${regLHP.tietBatDau}-${regLHP.tietKetThuc}.`
                            };
                        }
                    }
                }
            }
        }
    }
}

module.exports = ScheduleConflictRule;
