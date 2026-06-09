const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 5: QUẢN LÝ LỚP HỌC PHẦN (CLASS MANAGING)", () => {
    let adminToken;
    let maLopHP = "LHP261INT1" + Math.floor(Math.random() * 9000 + 1000); 
    let randomRoom = "A2-" + Math.floor(Math.random() * 800 + 100);
    let randomYear = 2030 + Math.floor(Math.random() * 20);
    let namHoc = `${randomYear}-${randomYear + 1}`;

    beforeAll(async () => {
        const adminRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "admin123" });
        adminToken = adminRes.body.token;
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

    afterAll(async () => {
        const db = require("../src/models");
        // Dọn dữ liệu test đã tạo để tránh tích tụ rác trong DB
        try {
            await db.Diem.destroy({ where: { maLopHP } });
            await db.DangKyHoc.destroy({ where: { maLopHP } });
            await db.LopHP.destroy({ where: { maLopHP } });
        } catch (e) {
            console.error("Lỗi dọn dữ liệu test lopHP:", e.message || e);
        }
        await db.sequelize.close();
    });
});
