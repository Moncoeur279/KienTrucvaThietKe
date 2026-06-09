const RegistrationRule = require("./RegistrationRule");

class ClassCapacityRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = context.lopHP;
        if (lopHP && lopHP.siSoToiDa && lopHP.siSoHienTai >= lopHP.siSoToiDa) {
            throw { status: 400, message: "Lớp học phần đã đủ sĩ số." };
        }
    }
}

module.exports = ClassCapacityRule;
