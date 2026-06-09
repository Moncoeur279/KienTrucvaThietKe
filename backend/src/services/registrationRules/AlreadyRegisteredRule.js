const RegistrationRule = require("./RegistrationRule");
const DangKyHocRepository = require("../../repository/DangKyHocRepository");

class AlreadyRegisteredRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const existing = await DangKyHocRepository.checkRegistration(mssv, maLopHP, context.transaction);
        if (existing) {
            throw { status: 400, message: "Bạn đã đăng ký lớp này rồi." };
        }

        const lopHP = context.lopHP;
        if (lopHP) {
            const sameSubject = await DangKyHocRepository.checkSameSubjectInSemester(
                mssv, lopHP.maMH, lopHP.hocKy, lopHP.namHoc, context.transaction
            );
            if (sameSubject) {
                throw { status: 400, message: "Bạn đã đăng ký môn này trong học kỳ này rồi (lớp khác)." };
            }
        }
    }
}

module.exports = AlreadyRegisteredRule;
