class UserProfile {
    constructor(account) {
        this.account = account;
    }

    /**
     * Nạp thêm thông tin chi tiết từ cơ sở dữ liệu (được ghi đè ở các lớp con nếu cần)
     */
    async loadDetails() {
        // Mặc định không làm gì
    }

    /**
     * Lấy thông tin cá nhân đầy đủ của người dùng
     * @returns {object}
     */
    getUserData() {
        return {
            id: this.account.id,
            tenTaiKhoan: this.account.tenTaiKhoan,
            vaiTro: this.account.vaiTro,
        };
    }

    /**
     * Lấy payload dùng để mã hóa JWT token
     * @returns {object}
     */
    getTokenPayload() {
        return {
            id: this.account.id,
            vaiTro: this.account.vaiTro,
        };
    }
}

module.exports = UserProfile;
