const UndergraduateGradingStrategy = require("./UndergraduateGradingStrategy");

const undergraduateStrategy = new UndergraduateGradingStrategy();

class GradingStrategyFactory {
    /**
     * Quyết định sử dụng chiến lược tính điểm
     * @param {string} maMH - Mã môn học
     * @param {string} maNganh - Mã ngành học
     */
    static getStrategy(maMH = "", maNganh = "") {
        return undergraduateStrategy;
    }
}

module.exports = GradingStrategyFactory;

