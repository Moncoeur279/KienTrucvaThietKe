const bcrypt = require("bcrypt");
const AdminRepository = require("../repository/AdminRepository");
const db = require("../models");

const SALT_ROUNDS = 10;
const DEFAULT_PASSWORD = "123456";

class AdminService {
    /**
     * Lấy danh sách tất cả tài khoản
     */
    async getAllAccounts() {
        const accounts = await AdminRepository.getAllAccounts();
        return accounts.map((acc) => {
            const plain = acc.toJSON();
            return {
                id: plain.id,
                tenTaiKhoan: plain.tenTaiKhoan,
                vaiTro: plain.vaiTro,
                trangThai: plain.trangThai,
                sinhVien: plain.SinhVien || null,
                giangVien: plain.GiangVien || null,
            };
        });
    }

    /**
     * Tạo tài khoản mới
     * @param {Object} data - { tenTaiKhoan, matKhau, vaiTro, sinhVien?, giangVien? }
     */
    async createAccount(data) {
        const { tenTaiKhoan, matKhau, vaiTro, sinhVien, giangVien } = data;

        // Kiểm tra tên tài khoản trùng (trước transaction để tránh lock dư)
        const existing = await AdminRepository.findByTenTaiKhoan(tenTaiKhoan);
        if (existing) {
            throw { status: 400, message: "Tên tài khoản đã tồn tại." };
        }

        // Validate vai trò
        if (!["SinhVien", "GiangVien", "Admin"].includes(vaiTro)) {
            throw { status: 400, message: "Vai trò không hợp lệ." };
        }

        // Validate thông tin SinhVien nếu vaiTro là SinhVien
        if (vaiTro === "SinhVien") {
            if (!sinhVien || !sinhVien.mssv || !sinhVien.hoTen) {
                throw { status: 400, message: "Vui lòng nhập MSSV và họ tên sinh viên." };
            }
            if (!sinhVien.maNganh) {
                throw { status: 400, message: "Vui lòng nhập mã ngành của sinh viên." };
            }
            const existingSV = await AdminRepository.findSinhVienByMSSV(sinhVien.mssv);
            if (existingSV) {
                throw { status: 400, message: `MSSV "${sinhVien.mssv}" đã tồn tại.` };
            }
        }

        // Validate thông tin GiangVien nếu vaiTro là GiangVien
        if (vaiTro === "GiangVien") {
            if (!giangVien || !giangVien.maGV || !giangVien.hoTen) {
                throw { status: 400, message: "Vui lòng nhập mã GV và họ tên giảng viên." };
            }
            const existingGV = await AdminRepository.findGiangVienByMaGV(giangVien.maGV);
            if (existingGV) {
                throw { status: 400, message: `Mã GV "${giangVien.maGV}" đã tồn tại.` };
            }
        }

        // Hash mật khẩu (ngoài transaction vì bcrypt tốn CPU)
        const hashedPassword = await bcrypt.hash(matKhau || DEFAULT_PASSWORD, SALT_ROUNDS);

        // Bọc toàn bộ các bước ghi DB trong transaction để đảm bảo tính toàn vẹn
        return await db.sequelize.transaction(async (transaction) => {
            // Tạo account
            const account = await AdminRepository.createAccount({
                tenTaiKhoan,
                matKhau: hashedPassword,
                vaiTro,
                trangThai: "HoatDong",
            }, transaction);

            // Tạo bản ghi liên kết
            if (vaiTro === "SinhVien" && sinhVien) {
                await AdminRepository.createSinhVien({
                    mssv: sinhVien.mssv,
                    hoTen: sinhVien.hoTen,
                    lop: sinhVien.lop || null,
                    khoaHoc: sinhVien.khoaHoc || null,
                    maNganh: sinhVien.maNganh,
                    accountID: account.id,
                }, transaction);
            }

            if (vaiTro === "GiangVien" && giangVien) {
                await AdminRepository.createGiangVien({
                    maGV: giangVien.maGV,
                    hoTen: giangVien.hoTen,
                    khoa: giangVien.khoa || null,
                    accountID: account.id,
                }, transaction);
            }

            return {
                id: account.id,
                tenTaiKhoan: account.tenTaiKhoan,
                vaiTro: account.vaiTro,
                trangThai: account.trangThai,
            };
        });
    }

    /**
     * Sửa thông tin tài khoản
     */
    async updateAccount(id, data) {
        const account = await AdminRepository.findAccountById(id);
        if (!account) {
            throw { status: 404, message: "Không tìm thấy tài khoản." };
        }

        const { tenTaiKhoan, sinhVien, giangVien } = data;

        // Kiểm tra tên tài khoản trùng (trước transaction để tránh lock dư)
        if (tenTaiKhoan && tenTaiKhoan !== account.tenTaiKhoan) {
            const existing = await AdminRepository.findByTenTaiKhoan(tenTaiKhoan);
            if (existing) {
                throw { status: 400, message: "Tên tài khoản đã tồn tại." };
            }
        }

        // Bọc tất cả các bước ghi trong transaction để Account và SinhVien/GiangVien đồng bộ
        await db.sequelize.transaction(async (transaction) => {
            const updateData = {};
            if (tenTaiKhoan) updateData.tenTaiKhoan = tenTaiKhoan;

            if (Object.keys(updateData).length > 0) {
                await AdminRepository.updateAccount(id, updateData, transaction);
            }

            if (account.vaiTro === "SinhVien" && sinhVien) {
                await AdminRepository.updateSinhVien(id, {
                    hoTen: sinhVien.hoTen,
                    lop: sinhVien.lop,
                    khoaHoc: sinhVien.khoaHoc,
                }, transaction);
            }

            if (account.vaiTro === "GiangVien" && giangVien) {
                await AdminRepository.updateGiangVien(id, {
                    hoTen: giangVien.hoTen,
                    khoa: giangVien.khoa,
                }, transaction);
            }
        });

        // Trả về tài khoản đã cập nhật (đọc sau transaction)
        return await AdminRepository.findAccountById(id);
    }

    /**
     * Khóa/Mở khóa tài khoản
     */
    async toggleAccountStatus(id) {
        const account = await AdminRepository.findAccountById(id);
        if (!account) {
            throw { status: 404, message: "Không tìm thấy tài khoản." };
        }

        const newStatus = account.trangThai === "HoatDong" ? "BiKhoa" : "HoatDong";
        await AdminRepository.updateAccount(id, { trangThai: newStatus });

        return {
            id: account.id,
            tenTaiKhoan: account.tenTaiKhoan,
            trangThai: newStatus,
        };
    }

    /**
     * Reset mật khẩu về mặc định
     */
    async resetPassword(id, newPassword) {
        const account = await AdminRepository.findAccountById(id);
        if (!account) {
            throw { status: 404, message: "Không tìm thấy tài khoản." };
        }

        const password = newPassword || DEFAULT_PASSWORD;
        const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
        await AdminRepository.updateAccount(id, { matKhau: hashedPassword });

        return {
            id: account.id,
            tenTaiKhoan: account.tenTaiKhoan,
            message: "Reset mật khẩu thành công.",
        };
    }
}

module.exports = new AdminService();
