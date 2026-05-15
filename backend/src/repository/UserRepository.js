const db = require("../models");

class UserRepository {
    /**
     * Tìm tài khoản theo tên tài khoản
     */
    async findAccountByTenTaiKhoan(tenTaiKhoan) {
        return await db.Account.findOne({
            where: { tenTaiKhoan },
        });
    }

    /**
     * Tìm sinh viên theo accountID (kèm thông tin Account)
     */
    async findStudentByAccountID(accountID) {
        return await db.SinhVien.findOne({
            where: { accountID },
        });
    }

    /**
     * Tìm giảng viên theo accountID (kèm thông tin Account)
     */
    async findTeacherByAccountID(accountID) {
        return await db.GiangVien.findOne({
            where: { accountID },
        });
    }

    /**
     * Tìm sinh viên theo MSSV (kèm Account)
     */
    async findStudentByMSSV(mssv) {
        return await db.SinhVien.findOne({
            where: { mssv },
            include: [{ model: db.Account }],
        });
    }

    /**
     * Tìm giảng viên theo tên (kèm Account)
     */
    async findTeacherByName(hoTen) {
        return await db.GiangVien.findOne({
            where: { hoTen },
            include: [{ model: db.Account }],
        });
    }
}

module.exports = new UserRepository();
