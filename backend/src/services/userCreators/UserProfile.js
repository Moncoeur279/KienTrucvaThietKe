class UserProfile {
    constructor(account) {
        this.account = account;
    }

    async loadDetails() {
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
