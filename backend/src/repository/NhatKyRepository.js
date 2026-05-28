const db = require("../models");

class NhatKyRepository {
    async log(accountID, hanhDong, bangBiTacDong, moTa) {
        try {
            return await db.NhatKyHeThong.create({
                accountID,
                hanhDong,
                bangBiTacDong,
                moTa
            });
        } catch (err) {
            console.error("Lỗi ghi nhật ký hệ thống:", err);
        }
    }
}

module.exports = new NhatKyRepository();
