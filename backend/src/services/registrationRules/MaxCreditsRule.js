const RegistrationRule = require("./RegistrationRule");

class MaxCreditsRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = context.lopHP;
        const activeDot = context.activeDot;
        const registered = context.registered;

        if (lopHP && activeDot && registered) {
            const currentCredits = registered.reduce((sum, r) => {
                const plain = r.toJSON();
                return sum + (plain.LopHP?.MonHoc?.soTinChi || 0);
            }, 0);
            const newCredits = lopHP.MonHoc?.soTinChi || 0;

            if (activeDot.soTinChiToiDa && (currentCredits + newCredits) > activeDot.soTinChiToiDa) {
                throw {
                    status: 400,
                    message: `Vượt quá số tín chỉ tối đa (${activeDot.soTinChiToiDa}). Bạn đang có ${currentCredits} TC, môn này ${newCredits} TC.`,
                };
            }
        }
    }
}

module.exports = MaxCreditsRule;
