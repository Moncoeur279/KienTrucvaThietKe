class SchedulingRule {
    /**
     * Xác thực luật xếp lịch
     * @param {object} data - Dữ liệu lớp học phần cần kiểm tra
     * @param {string} excludeMaLopHP - Mã lớp học phần cần loại trừ (khi cập nhật)
     * @param {object} transaction - Sequelize transaction (optional)
     */
    async validate(data, excludeMaLopHP, transaction = null) {
        throw new Error("Method 'validate()' must be implemented.");
    }
}

module.exports = SchedulingRule;
