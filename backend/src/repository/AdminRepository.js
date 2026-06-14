const db = require("../models");

class AdminRepository {
    /**
     * Lấy tất cả tài khoản kèm thông tin SinhVien/GiangVien
     */
    async getAllAccounts() {
        return await db.Account.findAll({
            attributes: ["id", "tenTaiKhoan", "vaiTro", "trangThai"],
            include: [
                {
                    model: db.SinhVien,
                    attributes: ["mssv", "hoTen", "lop", "khoaHoc"],
                    required: false,
                },
                {
                    model: db.GiangVien,
                    attributes: ["maGV", "hoTen", "khoa"],
                    required: false,
                },
            ],
            order: [["id", "ASC"]],
        });
    }

    /**
     * Tìm tài khoản theo ID
     */
    async findAccountById(id) {
        return await db.Account.findByPk(id, {
            include: [
                {
                    model: db.SinhVien,
                    attributes: ["mssv", "hoTen", "lop", "khoaHoc"],
                    required: false,
                },
                {
                    model: db.GiangVien,
                    attributes: ["maGV", "hoTen", "khoa"],
                    required: false,
                },
            ],
        });
    }

    /**
     * Kiểm tra tên tài khoản đã tồn tại chưa
     */
    async findByTenTaiKhoan(tenTaiKhoan) {
        return await db.Account.findOne({ where: { tenTaiKhoan } });
    }

    /**
     * Tạo tài khoản mới
     */
    async createAccount(data, transaction = null) {
        return await db.Account.create(data, { transaction });
    }

    /**
     * Tạo sinh viên liên kết với account
     */
    async createSinhVien(data, transaction = null) {
        return await db.SinhVien.create(data, { transaction });
    }

    /**
     * Tạo giảng viên liên kết với account
     */
    async createGiangVien(data, transaction = null) {
        return await db.GiangVien.create(data, { transaction });
    }

    /**
     * Cập nhật tài khoản
     */
    async updateAccount(id, data, transaction = null) {
        return await db.Account.update(data, { where: { id }, transaction });
    }

    /**
     * Cập nhật thông tin sinh viên
     */
    async updateSinhVien(accountID, data, transaction = null) {
        return await db.SinhVien.update(data, { where: { accountID }, transaction });
    }

    /**
     * Cập nhật thông tin giảng viên
     */
    async updateGiangVien(accountID, data, transaction = null) {
        return await db.GiangVien.update(data, { where: { accountID }, transaction });
    }

    /**
     * Xóa sinh viên theo accountID
     */
    async deleteSinhVienByAccountID(accountID, transaction = null) {
        return await db.SinhVien.destroy({ where: { accountID }, transaction });
    }

    /**
     * Xóa giảng viên theo accountID
     */
    async deleteGiangVienByAccountID(accountID, transaction = null) {
        return await db.GiangVien.destroy({ where: { accountID }, transaction });
    }

    /**
     * Xóa account theo ID
     */
    async deleteAccount(id, transaction = null) {
        return await db.Account.destroy({ where: { id }, transaction });
    }

    /**
     * Kiểm tra MSSV đã tồn tại chưa
     */
    async findSinhVienByMSSV(mssv) {
        return await db.SinhVien.findOne({ where: { mssv } });
    }

    /**
     * Kiểm tra mã GV đã tồn tại chưa
     */
    async findGiangVienByMaGV(maGV) {
        return await db.GiangVien.findOne({ where: { maGV } });
    }
}

module.exports = new AdminRepository();
