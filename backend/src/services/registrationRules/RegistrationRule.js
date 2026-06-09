class RegistrationRule {
    /**
     * @param {string} mssv
     * @param {string} maLopHP
     * @param {object} context - Dữ liệu chia sẻ giữa các rule để tránh truy vấn DB lặp lại
     */
    async validate(mssv, maLopHP, context) {
        throw new Error("Method 'validate()' must be implemented.");
    }
}

module.exports = RegistrationRule;
