/**
 * Seed script — Dữ liệu mẫu 2 năm học (2024-2025, 2025-2026)
 * 20 môn học, 10 SV (K2024+K2025), 3 GV, 38 lớp HP, ~190 bản ghi điểm
 * Chạy: node src/seed.js
 */
const bcrypt = require("bcrypt");
const { sequelize } = require("./config/dbConfig");
require("./models");
const db = require("./models");
const D = require("./seedData");

function calcGrade(tb) {
    if (tb >= 8.5) return "A";
    if (tb >= 7.0) return "B+";
    if (tb >= 5.5) return "B";
    if (tb >= 4.0) return "C+";
    return "C";
}
function clamp(v) { return Math.round(Math.max(0, Math.min(10, v)) * 10) / 10; }

async function seed() {
    try {
        console.log("🔄 Kết nối database...");
        await sequelize.authenticate();
        console.log("✅ OK!");

        // 1. Drop tables
        console.log("🔄 Xóa bảng cũ...");
        const drops = ['NhatKyHeThong','PhucKhao','DotDangKy','Diem','DangKyHoc','LopHP','MonHocTienQuyet','MonHoc','GiangVien','SinhVien','Account'];
        await sequelize.query(`DECLARE @s NVARCHAR(MAX)='';SELECT @s+='ALTER TABLE ['+OBJECT_SCHEMA_NAME(parent_object_id)+'].['+OBJECT_NAME(parent_object_id)+'] DROP CONSTRAINT ['+name+']; ' FROM sys.foreign_keys;IF LEN(@s)>0 EXEC sp_executesql @s`).catch(()=>{});
        for (const t of drops) await sequelize.query(`IF OBJECT_ID('${t}','U') IS NOT NULL DROP TABLE [${t}]`).catch(()=>{});
        console.log("   ✅ Xong");

        // 2. Create tables
        console.log("🔄 Tạo bảng...");
        await sequelize.query(`CREATE TABLE Account (id INT IDENTITY(1,1) PRIMARY KEY, tenTaiKhoan NVARCHAR(50) NOT NULL UNIQUE, matKhau NVARCHAR(255) NOT NULL, vaiTro NVARCHAR(20) NOT NULL, trangThai NVARCHAR(20) DEFAULT 'HoatDong')`);
        await sequelize.query(`CREATE TABLE SinhVien (mssv NVARCHAR(20) PRIMARY KEY, hoTen NVARCHAR(100) NOT NULL, lop NVARCHAR(20), khoaHoc NVARCHAR(20), accountID INT NOT NULL UNIQUE REFERENCES Account(id))`);
        await sequelize.query(`CREATE TABLE GiangVien (maGV NVARCHAR(20) PRIMARY KEY, hoTen NVARCHAR(100) NOT NULL, accountID INT NOT NULL UNIQUE REFERENCES Account(id), khoa NVARCHAR(50))`);
        await sequelize.query(`CREATE TABLE MonHoc (maMH NVARCHAR(20) PRIMARY KEY, tenMH NVARCHAR(200) NOT NULL, soTinChi INT, tyLeCC FLOAT DEFAULT 0, tyLeGK FLOAT DEFAULT 0, tyLeCK FLOAT DEFAULT 0)`);
        await sequelize.query(`CREATE TABLE MonHocTienQuyet (maMH NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), maMHTienQuyet NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), PRIMARY KEY (maMH, maMHTienQuyet))`);
        await sequelize.query(`CREATE TABLE LopHP (maLopHP NVARCHAR(20) PRIMARY KEY, maMH NVARCHAR(20) NOT NULL REFERENCES MonHoc(maMH), maGV NVARCHAR(20) NOT NULL REFERENCES GiangVien(maGV), hocKy INT, namHoc NVARCHAR(20), phongHoc NVARCHAR(20), thu INT, tietBatDau INT, tietKetThuc INT, siSoToiDa INT, siSoHienTai INT DEFAULT 0)`);
        await sequelize.query(`CREATE TABLE DangKyHoc (maLopHP NVARCHAR(20) NOT NULL REFERENCES LopHP(maLopHP), mssv NVARCHAR(20) NOT NULL REFERENCES SinhVien(mssv), ngayDangKy DATETIME DEFAULT GETDATE(), trangThai NVARCHAR(20), PRIMARY KEY (maLopHP, mssv))`);
        await sequelize.query(`CREATE TABLE Diem (id INT IDENTITY(1,1) PRIMARY KEY, mssv NVARCHAR(20) NOT NULL REFERENCES SinhVien(mssv), maLopHP NVARCHAR(20) NOT NULL REFERENCES LopHP(maLopHP), diemCC FLOAT, diemGK FLOAT, diemCK FLOAT, diemTB FLOAT, XepLoai NVARCHAR(20), TrangThai NVARCHAR(20) DEFAULT 'ChuaCongBo', NgayCapNhat DATETIME DEFAULT GETDATE())`);
        await sequelize.query(`CREATE TABLE DotDangKy (id INT IDENTITY(1,1) PRIMARY KEY, hocKy INT, namHoc NVARCHAR(20), ngayBatDau DATETIME, ngayKetThuc DATETIME, soTinChiToiDa INT)`);
        await sequelize.query(`CREATE TABLE NhatKyHeThong (id INT IDENTITY(1,1) PRIMARY KEY, accountID INT NOT NULL REFERENCES Account(id), hanhDong NVARCHAR(100) NOT NULL, bangBiTacDong NVARCHAR(50), thoiGian DATETIME DEFAULT GETDATE(), moTa NVARCHAR(MAX))`);
        console.log("✅ Tạo bảng xong!");

        const hash = async (pw) => await bcrypt.hash(pw, 10);

        // 3. Accounts (1 admin + 3 GV + 10 SV = 14)
        console.log("🔄 Tạo tài khoản...");
        const accData = [
            { tenTaiKhoan:"admin", matKhau:await hash("admin123"), vaiTro:"Admin", trangThai:"HoatDong" },
        ];
        for (const gv of D.giangViens) accData.push({ tenTaiKhoan:gv.maGV.toLowerCase(), matKhau:await hash("123456"), vaiTro:"GiangVien", trangThai:"HoatDong" });
        for (const sv of D.sinhViens) accData.push({ tenTaiKhoan:sv.mssv.toLowerCase(), matKhau:await hash("123456"), vaiTro:"SinhVien", trangThai:"HoatDong" });
        const accounts = await db.Account.bulkCreate(accData);
        console.log(`   ✅ ${accounts.length} tài khoản`);

        // 4. Teachers
        console.log("🔄 Tạo giảng viên...");
        for (let i = 0; i < D.giangViens.length; i++) {
            await db.GiangVien.create({ ...D.giangViens[i], accountID: accounts[1+i].id });
        }
        console.log(`   ✅ ${D.giangViens.length} giảng viên`);

        // 5. Students
        console.log("🔄 Tạo sinh viên...");
        for (let i = 0; i < D.sinhViens.length; i++) {
            await db.SinhVien.create({ ...D.sinhViens[i], accountID: accounts[4+i].id });
        }
        console.log(`   ✅ ${D.sinhViens.length} sinh viên`);

        // 6. Subjects
        console.log("🔄 Tạo môn học...");
        await db.MonHoc.bulkCreate(D.monHocs);
        console.log(`   ✅ ${D.monHocs.length} môn học`);

        // 7. Prerequisites
        console.log("🔄 Tạo môn tiên quyết...");
        await db.MonHocTienQuyet.bulkCreate(D.tienQuyet.map(([maMH,maMHTienQuyet])=>({maMH,maMHTienQuyet})));
        console.log(`   ✅ ${D.tienQuyet.length} quan hệ tiên quyết`);

        // 8. Class sections
        console.log("🔄 Tạo lớp học phần...");
        const lopHPData = D.lopHPs.map(r=>({
            maLopHP:r[0],maMH:r[1],maGV:r[2],hocKy:r[3],namHoc:r[4],
            phongHoc:r[5],thu:r[6],tietBatDau:r[7],tietKetThuc:r[8],siSoToiDa:r[9],siSoHienTai:r[10]
        }));
        await db.LopHP.bulkCreate(lopHPData);
        console.log(`   ✅ ${lopHPData.length} lớp HP`);

        // Build lookup: maLopHP -> {hocKy, namHoc, maMH}
        const lopMap = {};
        for (const l of lopHPData) lopMap[l.maLopHP] = l;
        const mhMap = {};
        for (const m of D.monHocs) mhMap[m.maMH] = m;

        // 9. Enrollments + Grades (batch insert for speed)
        console.log("🔄 Tạo đăng ký học + điểm...");
        let enrollCount = 0, gradeCount = 0;
        let rng = 42;
        function nextRng() { rng = (rng * 1103515245 + 12345) & 0x7fffffff; return (rng % 100) / 100; }

        const enrollments = D.genEnrollments();
        const BATCH = 50;
        let enrollBatch = [], diemBatch = [];

        for (const [maLopHP, students, regDate] of enrollments) {
            // Update siSoHienTai
            await sequelize.query(`UPDATE LopHP SET siSoHienTai=${students.length} WHERE maLopHP='${maLopHP}'`);
            for (const mssv of students) {
                enrollBatch.push(`('${maLopHP}','${mssv}','${regDate}',N'DaDangKy')`);
                enrollCount++;
                const lop = lopMap[maLopHP]; const mh = mhMap[lop.maMH];
                const semKey = `${lop.hocKy}-${lop.namHoc}`;
                const p = D.studentProfiles[mssv]; const v = nextRng()-0.5;
                const cc=clamp(p[0]+v), gk=clamp(p[1]+v*1.2), ck=clamp(p[2]+v*0.8);
                const tb=Math.round((cc*mh.tyLeCC+gk*mh.tyLeGK+ck*mh.tyLeCK)*100)/100;
                const xl=calcGrade(tb);
                const st=D.publishedSemesters.includes(semKey)?"DaCongBo":"ChuaCongBo";
                diemBatch.push(`('${mssv}','${maLopHP}',${cc},${gk},${ck},${tb},N'${xl}',N'${st}',GETDATE())`);
                gradeCount++;
                if (enrollBatch.length >= BATCH) {
                    await sequelize.query(`INSERT INTO DangKyHoc (maLopHP,mssv,ngayDangKy,trangThai) VALUES ${enrollBatch.join(",")}`);
                    await sequelize.query(`INSERT INTO Diem (mssv,maLopHP,diemCC,diemGK,diemCK,diemTB,XepLoai,TrangThai,NgayCapNhat) VALUES ${diemBatch.join(",")}`);
                    enrollBatch=[]; diemBatch=[];
                    process.stdout.write(`\r   📝 ${enrollCount} đăng ký...`);
                }
            }
        }
        if (enrollBatch.length > 0) {
            await sequelize.query(`INSERT INTO DangKyHoc (maLopHP,mssv,ngayDangKy,trangThai) VALUES ${enrollBatch.join(",")}`);
            await sequelize.query(`INSERT INTO Diem (mssv,maLopHP,diemCC,diemGK,diemCK,diemTB,XepLoai,TrangThai,NgayCapNhat) VALUES ${diemBatch.join(",")}`);
        }
        console.log(`   ✅ ${enrollCount} đăng ký, ${gradeCount} bản ghi điểm`);

        // 10. Registration periods
        console.log("🔄 Tạo đợt đăng ký...");
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2024-2025','2024-08-01','2024-08-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (2,N'2024-2025','2025-01-01','2025-01-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (1,N'2025-2026','2025-08-01','2025-08-30',25)`);
        await sequelize.query(`INSERT INTO DotDangKy (hocKy,namHoc,ngayBatDau,ngayKetThuc,soTinChiToiDa) VALUES (2,N'2025-2026','2026-01-01','2026-06-30',25)`);
        console.log("   ✅ 4 đợt đăng ký");

        // 11. Activity log
        console.log("🔄 Tạo nhật ký...");
        const logs = [
            [1,"Đăng nhập","Account","Admin đăng nhập"],
            [1,"Tạo môn học","MonHoc","Tạo 20 môn học"],
            [1,"Tạo lớp HP","LopHP","Tạo 38 lớp HP"],
            [2,"Nhập điểm","Diem","GV001 nhập điểm HK1 2024-2025"],
            [2,"Công bố điểm","Diem","Công bố điểm HK1 2024-2025"],
            [3,"Nhập điểm","Diem","GV002 nhập điểm HK2 2024-2025"],
            [3,"Công bố điểm","Diem","Công bố điểm HK2 2024-2025"],
        ];
        for (const [aid,act,tbl,desc] of logs) {
            await sequelize.query(`INSERT INTO NhatKyHeThong (accountID,hanhDong,bangBiTacDong,thoiGian,moTa) VALUES (${aid},N'${act}',N'${tbl}',GETDATE(),N'${desc}')`);
        }
        console.log(`   ✅ ${logs.length} nhật ký`);

        // Summary
        console.log("\n" + "=".repeat(50));
        console.log("🎉 SEED DATA HOÀN TẤT!");
        console.log("=".repeat(50));
        console.log("\n📋 Tài khoản:");
        console.log("  admin/admin123 (Admin)");
        console.log("  gv001,gv002,gv003 / 123456 (GiangVien)");
        console.log("  sv001-sv010 / 123456 (SinhVien)");
        console.log(`\n📊 Dữ liệu:`);
        console.log(`  • ${D.monHocs.length} môn học (${D.tienQuyet.length} tiên quyết)`);
        console.log(`  • ${lopHPData.length} lớp HP (4 học kỳ)`);
        console.log(`  • ${D.sinhViens.length} SV (K2024: 5, K2025: 5)`);
        console.log(`  • ${enrollCount} đăng ký, ${gradeCount} điểm`);
        console.log(`  • 4 đợt ĐK (HK2 2025-2026 đang mở)`);

        process.exit(0);
    } catch (err) {
        console.error("❌ Lỗi:", err);
        process.exit(1);
    }
}

seed();
