const RegistrationRule = require("./RegistrationRule");
const DangKyHocRepository = require("../../repository/DangKyHocRepository");

class PrerequisitesRule extends RegistrationRule {
    async validate(mssv, maLopHP, context) {
        const lopHP = context.lopHP;
        if (lopHP) {
            const prerequisites = await DangKyHocRepository.getPrerequisites(lopHP.maMH, context.transaction);
            if (prerequisites.length > 0) {
                const passedSubjects = await DangKyHocRepository.getPassedSubjects(mssv, context.transaction);
                const passedMaMH = passedSubjects.map(d => d.LopHP?.maMH).filter(Boolean);

                for (const prereq of prerequisites) {
                    if (!passedMaMH.includes(prereq.maMHTienQuyet)) {
                        throw {
                            status: 400,
                            message: `Chưa đạt môn tiên quyết: ${prereq.maMHTienQuyet}. Vui lòng hoàn thành trước khi đăng ký.`,
                        };
                    }
                }
            }
        }
    }
}

module.exports = PrerequisitesRule;
