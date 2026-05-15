const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const UserRepository = require("../repository/UserRepository");
require("dotenv").config();

class AuthService {
    /**
     * Đăng nhập bằng tên tài khoản + mật khẩu
     * @param {string} tenTaiKhoan
     * @param {string} matKhau
     * @returns {{ token, user }} JWT token và thông tin user
     */
    async login(tenTaiKhoan, matKhau) {
        // 1. Tìm tài khoản
        const account = await UserRepository.findAccountByTenTaiKhoan(tenTaiKhoan);
        if (!account) {
            throw { status: 401, message: "Tên tài khoản không tồn tại." };
        }

        // 2. Kiểm tra trạng thái tài khoản
        if (account.trangThai === "BiKhoa") {
            throw { status: 403, message: "Tài khoản đã bị khóa. Vui lòng liên hệ quản trị viên." };
        }

        // 3. So sánh mật khẩu với bcrypt
        const isMatch = await bcrypt.compare(matKhau, account.matKhau);
        if (!isMatch) {
            throw { status: 401, message: "Mật khẩu không đúng." };
        }

        // 4. Lấy thông tin chi tiết theo vai trò
        let userData = {
            id: account.id,
            tenTaiKhoan: account.tenTaiKhoan,
            vaiTro: account.vaiTro,
        };

        let tokenPayload = {
            id: account.id,
            vaiTro: account.vaiTro,
        };

        if (account.vaiTro === "SinhVien") {
            const sinhVien = await UserRepository.findStudentByAccountID(account.id);
            if (sinhVien) {
                userData.mssv = sinhVien.mssv;
                userData.hoTen = sinhVien.hoTen;
                userData.lop = sinhVien.lop;
                userData.khoaHoc = sinhVien.khoaHoc;
                tokenPayload.mssv = sinhVien.mssv;
            }
        } else if (account.vaiTro === "GiangVien") {
            const giangVien = await UserRepository.findTeacherByAccountID(account.id);
            if (giangVien) {
                userData.maGV = giangVien.maGV;
                userData.hoTen = giangVien.hoTen;
                userData.khoa = giangVien.khoa;
                tokenPayload.maGV = giangVien.maGV;
            }
        } else if (account.vaiTro === "Admin") {
            userData.hoTen = "Quản trị viên";
        }

        // 5. Tạo JWT token
        const token = jwt.sign(tokenPayload, process.env.JWT_SECRET, {
            expiresIn: process.env.JWT_EXPIRES_IN || "24h",
        });

        return { token, user: userData };
    }

    /**
     * Lấy thông tin user từ token payload (cho route GET /me)
     */
    async getMe(userPayload) {
        // Dùng trực tiếp payload từ token
        let userData = {
            id: userPayload.id,
            vaiTro: userPayload.vaiTro,
        };

        if (userPayload.vaiTro === "SinhVien" && userPayload.mssv) {
            const sinhVien = await UserRepository.findStudentByAccountID(userPayload.id);
            if (sinhVien) {
                userData.mssv = sinhVien.mssv;
                userData.hoTen = sinhVien.hoTen;
                userData.lop = sinhVien.lop;
                userData.khoaHoc = sinhVien.khoaHoc;
            }
        } else if (userPayload.vaiTro === "GiangVien" && userPayload.maGV) {
            const giangVien = await UserRepository.findTeacherByAccountID(userPayload.id);
            if (giangVien) {
                userData.maGV = giangVien.maGV;
                userData.hoTen = giangVien.hoTen;
                userData.khoa = giangVien.khoa;
            }
        } else if (userPayload.vaiTro === "Admin") {
            userData.hoTen = "Quản trị viên";
        }

        return userData;
    }

    /**
     * Đổi mật khẩu
     */
    async changePassword(userId, oldPassword, newPassword) {
        const db = require("../models");
        const account = await db.Account.findByPk(userId);
        if (!account) throw { status: 404, message: "Không tìm thấy tài khoản." };

        const isMatch = await bcrypt.compare(oldPassword, account.matKhau);
        if (!isMatch) throw { status: 400, message: "Mật khẩu cũ không đúng." };

        if (newPassword.length < 4) throw { status: 400, message: "Mật khẩu mới phải có ít nhất 4 ký tự." };

        const hashed = await bcrypt.hash(newPassword, 10);
        await db.Account.update({ matKhau: hashed }, { where: { id: userId } });
        return { message: "Đổi mật khẩu thành công." };
    }

    /**
     * Thống kê tổng quan cho Admin Dashboard
     */
    async getDashboardStats() {
        const db = require("../models");
        const { sequelize } = require("../config/dbConfig");

        const [totalAccounts, totalSV, totalGV, totalMH, totalLHP] = await Promise.all([
            db.Account.count(),
            db.SinhVien.count(),
            db.GiangVien.count(),
            db.MonHoc.count(),
            db.LopHP.count(),
        ]);

        // Raw query cho DotDangKy để tránh lỗi timezone
        let activeDot = null;
        try {
            const [rows] = await sequelize.query(
                `SELECT TOP 1 * FROM DotDangKy WHERE ngayBatDau <= GETDATE() AND ngayKetThuc >= GETDATE()`
            );
            if (rows && rows.length > 0) activeDot = rows[0];
        } catch (e) { /* ignore */ }

        return { totalAccounts, totalSV, totalGV, totalMH, totalLHP, activeDot };
    }
}

module.exports = new AuthService();
