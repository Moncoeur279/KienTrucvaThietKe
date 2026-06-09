const RegistrationRule = require("./RegistrationRule");
const DangKyHocRepository = require("../../repository/DangKyHocRepository");

class ClassExistsRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = await DangKyHocRepository.findClassByMaLopHP(maLopHP, context.transaction);
        if (!lopHP) {
            throw { status: 404, message: "Không tìm thấy lớp học phần." };
        }

        const activeDot = context.activeDot;
        if (activeDot && (lopHP.hocKy !== activeDot.hocKy || lopHP.namHoc !== activeDot.namHoc)) {
            throw { status: 400, message: "Lớp học phần không thuộc đợt đăng ký hiện tại." };
        }

        context.lopHP = lopHP;
    }
}

module.exports = ClassExistsRule;
