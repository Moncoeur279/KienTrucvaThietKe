const RegistrationRule = require("./RegistrationRule");
const DangKyHocRepository = require("../../repository/DangKyHocRepository");

class ActiveDotRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const activeDot = await DangKyHocRepository.getActiveDot({ vaiTro: "SinhVien", mssv }, context.transaction);
        if (!activeDot) {
            throw { status: 400, message: "Hiện không có đợt đăng ký nào đang mở." };
        }
        context.activeDot = activeDot;
    }
}

module.exports = ActiveDotRule;
