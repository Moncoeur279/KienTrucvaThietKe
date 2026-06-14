const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 5: QUẢN LÝ LỚP HỌC PHẦN (CLASS MANAGING)", () => {
    let adminToken;
    let studentToken;
    let maLopHP = "LHP261INT1" + Math.floor(Math.random() * 9000 + 1000); 
    let randomRoom = "A2-" + Math.floor(Math.random() * 800 + 100);
    let randomYear = 2030 + Math.floor(Math.random() * 20);
    let namHoc = `${randomYear}-${randomYear + 1}`;
    let testLopHPCode = "LHP999TEST01";

    beforeAll(async () => {
        const adminRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "admin123" });
        adminToken = adminRes.body.token;

        const studentRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv001", matKhau: "123456" });
        studentToken = studentRes.body.token;

        // Tạo một lớp học phần ảo bằng sequelize để test xóa
        const db = require("../src/models");
        try {
            await db.LopHP.create({
                maLopHP: testLopHPCode,
                maMH: "BAS1101",
                maGV: "GV001",
                hocKy: 1,
                namHoc: "2026-2027",
                phongHoc: "A2-301",
                thu: 2,
                tietBatDau: 1,
                tietKetThuc: 4,
                siSoToiDa: 40,
                siSoHienTai: 0
            });
        } catch (err) {
            console.error("Thiết lập lớp học phần thử nghiệm thất bại:", err.message || err);
        }
    });

    test("Admin xem danh sách tất cả các lớp học phần thành công", async () => {
        const res = await request(app)
            .get("/api/admin/lophp")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("lopHPs");
        expect(Array.isArray(res.body.lopHPs)).toBe(true);
        console.log("   ✅ [PASS] UC5 - TC01: Admin xem danh sách tất cả các lớp học phần thành công");
    });

    test("Admin tạo mới một lớp học phần thành công", async () => {
        const payload = {
            maLopHP: maLopHP,
            maMH: "INT1101", // Tin học cơ sở
            maGV: "GV007",   // Giảng viên chuyên ngành CNTT
            hocKy: 1,
            namHoc: namHoc,
            phongHoc: randomRoom,
            thu: 2,
            tietBatDau: 1,
            tietKetThuc: 4,
            siSoToiDa: 60
        };

        const res = await request(app)
            .post("/api/admin/lophp")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(201);
        expect(res.body.lopHP).toHaveProperty("maLopHP", maLopHP);
        console.log(`   ✅ [PASS] UC5 - TC02: Admin tạo mới một lớp học phần thành công (Mã: ${maLopHP})`);
    });

    test("Admin cập nhật thông tin lớp học phần thành công", async () => {
        const updatedRoom = "A2-" + Math.floor(Math.random() * 800 + 100);
        const payload = {
            phongHoc: updatedRoom,
            siSoToiDa: 80
        };

        const res = await request(app)
            .put(`/api/admin/lophp/${maLopHP}`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("message", "Cập nhật lớp HP thành công.");
        console.log(`   ✅ [PASS] UC5 - TC03: Admin cập nhật thông tin lớp học phần thành công (Phòng: ${updatedRoom})`);
    });

    test("Admin lấy danh sách sinh viên tham gia lớp học phần thành công", async () => {
        const res = await request(app)
            .get(`/api/admin/lophp/${maLopHP}/sinhvien`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("students");
        console.log("   ✅ [PASS] UC5 - TC04: Admin lấy danh sách sinh viên tham gia lớp học phần thành công");
    });

    test("Admin lấy danh sách lớp học duy nhất từ cơ sở dữ liệu thành công", async () => {
        const res = await request(app)
            .get("/api/admin/classes")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("classes");
        expect(Array.isArray(res.body.classes)).toBe(true);
        console.log("   ✅ [PASS] UC5 - TC05: Admin lấy danh sách lớp học duy nhất từ cơ sở dữ liệu thành công");
    });

    test("Admin lấy danh sách khoa duy nhất từ cơ sở dữ liệu thành công", async () => {
        const res = await request(app)
            .get("/api/admin/faculties")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("faculties");
        expect(Array.isArray(res.body.faculties)).toBe(true);
        console.log("   ✅ [PASS] UC5 - TC06: Admin lấy danh sách khoa duy nhất từ cơ sở dữ liệu thành công");
    });

    test("Tài khoản không phải Admin (Sinh viên) bị từ chối lấy danh sách lớp/khoa", async () => {
        const resClass = await request(app)
            .get("/api/admin/classes")
            .set("Authorization", `Bearer ${studentToken}`);
        expect(resClass.statusCode).toBe(403);

        const resFaculty = await request(app)
            .get("/api/admin/faculties")
            .set("Authorization", `Bearer ${studentToken}`);
        expect(resFaculty.statusCode).toBe(403);
        console.log("   ✅ [PASS] UC5 - TC07: Tài khoản không phải Admin (Sinh viên) bị từ chối lấy danh sách lớp/khoa");
    });

    test("Admin xóa lớp học phần có sĩ số bằng 0 thành công", async () => {
        const res = await request(app)
            .delete(`/api/admin/lophp/${testLopHPCode}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toContain("thành công");
        console.log("   ✅ [PASS] UC5 - TC08: Admin xóa lớp học phần có sĩ số bằng 0 thành công");
    });

    test("Admin bị chặn khi xóa lớp học phần đã có sinh viên đăng ký học (sĩ số > 0)", async () => {
        // Lớp Tiếng Anh LHP252BAS130201 trong DB mẫu đã có đăng ký học (sĩ số > 0)
        const res = await request(app)
            .delete("/api/admin/lophp/LHP252BAS130201")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("đã có sinh viên đăng ký học");
        console.log("   ✅ [PASS] UC5 - TC09: Admin bị chặn khi xóa lớp học phần đã có sinh viên đăng ký học (sĩ số > 0)");
    });

    afterAll(async () => {
        const db = require("../src/models");
        // Dọn dữ liệu test đã tạo để tránh tích tụ rác trong DB
        try {
            await db.Diem.destroy({ where: { maLopHP } });
            await db.DangKyHoc.destroy({ where: { maLopHP } });
            await db.LopHP.destroy({ where: { maLopHP } });
            await db.LopHP.destroy({ where: { maLopHP: testLopHPCode } });
        } catch (e) {
            console.error("Lỗi dọn dữ liệu test lopHP:", e.message || e);
        }
        await db.sequelize.close();
    });
});
