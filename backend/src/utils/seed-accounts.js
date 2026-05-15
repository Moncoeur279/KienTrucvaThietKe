/**
 * Script tạo dữ liệu mẫu cho hệ thống
 * Chạy: node src/utils/seed-accounts.js
 * 
 * Script này sẽ:
 * 1. Sync database (tạo bảng nếu chưa có)
 * 2. Tạo tài khoản mẫu với mật khẩu đã hash bằng bcrypt
 * 3. Tạo SinhVien và GiangVien liên kết với Account
 */
const bcrypt = require("bcrypt");
require("dotenv").config({ path: require("path").resolve(__dirname, "../../.env") });

const { sequelize } = require("../config/dbConfig");

// Import models (và associations)
require("../models");

const db = require("../models");

const SALT_ROUNDS = 10;

const seedData = async () => {
    try {
        // 1. Kết nối DB
        await sequelize.authenticate();
        console.log("✅ Kết nối database thành công!");

        // 2. Sync tất cả model — tạo bảng nếu chưa có
        await sequelize.sync({ alter: true });
        console.log("✅ Sync database thành công — các bảng đã được tạo/cập nhật!");

        // 3. Kiểm tra xem đã có dữ liệu chưa
        const existingAccounts = await db.Account.count();
        if (existingAccounts > 0) {
            console.log(`⚠️  Đã có ${existingAccounts} tài khoản trong database.`);
            console.log("   Bỏ qua seed để tránh trùng lặp.");
            console.log("   Nếu muốn reset, hãy xóa dữ liệu thủ công rồi chạy lại.");
            process.exit(0);
        }

        // 4. Tạo tài khoản mẫu
        console.log("\n📝 Đang tạo tài khoản mẫu...");

        // Hash mật khẩu
        const defaultPassword = await bcrypt.hash("123456", SALT_ROUNDS);

        // Tạo tài khoản Admin
        const adminAccount = await db.Account.create({
            tenTaiKhoan: "admin",
            matKhau: defaultPassword,
            vaiTro: "Admin",
            trangThai: "HoatDong",
        });
        console.log(`   ✅ Admin: admin / 123456`);

        // Tạo tài khoản Giảng viên
        const gvAccount = await db.Account.create({
            tenTaiKhoan: "giangvien01",
            matKhau: defaultPassword,
            vaiTro: "GiangVien",
            trangThai: "HoatDong",
        });

        await db.GiangVien.create({
            maGV: "GV001",
            hoTen: "Nguyễn Văn A",
            khoa: "Công nghệ thông tin",
            accountID: gvAccount.id,
        });
        console.log(`   ✅ Giảng viên: giangvien01 / 123456 (GV001 - Nguyễn Văn A)`);

        // Tạo tài khoản Sinh viên
        const svAccount = await db.Account.create({
            tenTaiKhoan: "sinhvien01",
            matKhau: defaultPassword,
            vaiTro: "SinhVien",
            trangThai: "HoatDong",
        });

        await db.SinhVien.create({
            mssv: "SV001",
            hoTen: "Trần Văn B",
            lop: "CNTT01",
            khoaHoc: "2023-2027",
            accountID: svAccount.id,
        });
        console.log(`   ✅ Sinh viên: sinhvien01 / 123456 (SV001 - Trần Văn B)`);

        // Tạo thêm sinh viên thứ 2
        const svAccount2 = await db.Account.create({
            tenTaiKhoan: "sinhvien02",
            matKhau: defaultPassword,
            vaiTro: "SinhVien",
            trangThai: "HoatDong",
        });

        await db.SinhVien.create({
            mssv: "SV002",
            hoTen: "Lê Thị C",
            lop: "CNTT01",
            khoaHoc: "2023-2027",
            accountID: svAccount2.id,
        });
        console.log(`   ✅ Sinh viên: sinhvien02 / 123456 (SV002 - Lê Thị C)`);

        console.log("\n🎉 Seed dữ liệu thành công!");
        console.log("\n📋 Danh sách tài khoản test:");
        console.log("   ┌──────────────┬──────────┬───────────┐");
        console.log("   │ Tên TK       │ Mật khẩu │ Vai trò   │");
        console.log("   ├──────────────┼──────────┼───────────┤");
        console.log("   │ admin        │ 123456   │ Admin     │");
        console.log("   │ giangvien01  │ 123456   │ GiangVien │");
        console.log("   │ sinhvien01   │ 123456   │ SinhVien  │");
        console.log("   │ sinhvien02   │ 123456   │ SinhVien  │");
        console.log("   └──────────────┴──────────┴───────────┘");

        process.exit(0);
    } catch (error) {
        console.error("❌ Lỗi seed dữ liệu:", error);
        process.exit(1);
    }
};

seedData();
