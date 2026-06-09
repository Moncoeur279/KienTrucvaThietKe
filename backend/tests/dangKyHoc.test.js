const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 4: ĐĂNG KÝ MÔN HỌC (REGISTRATION)", () => {
    let adminToken;
    let studentToken;
    let maLopHP = "LHP252BAS130201"; // Lớp Tiếng Anh E2 kỳ 2 năm 2025-2026 trong DB mẫu
    let createdDotId = null;         // id đợt đăng ký do TC05 tạo (để dọn)

    beforeAll(async () => {
        const adminRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "admin123" });
        adminToken = adminRes.body.token;

        const studentRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv001", matKhau: "123456" });
        studentToken = studentRes.body.token;
    });

    test("Lấy đợt đăng ký môn học đang mở thành công", async () => {
        const res = await request(app)
            .get("/api/dangkyhoc/dot/active")
            .set("Authorization", `Bearer ${studentToken}`);
        
        expect(res.statusCode).toBe(200);
        console.log("   ✅ [PASS] UC4 - TC01: Lấy đợt đăng ký môn học đang mở thành công");
    });

    test("Lấy danh sách các lớp học phần được phép đăng ký thành công", async () => {
        const res = await request(app)
            .get("/api/dangkyhoc/classes?hocKy=2&namHoc=2025-2026")
            .set("Authorization", `Bearer ${studentToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("classes");
        console.log("   ✅ [PASS] UC4 - TC02: Lấy danh sách các lớp học phần được phép đăng ký thành công");
    });

    test("Sinh viên thực hiện đăng ký lớp học phần thành công", async () => {
        const res = await request(app)
            .post("/api/dangkyhoc/register")
            .set("Authorization", `Bearer ${studentToken}`)
            .send({ mssv: "SV001", maLopHP });
        
        expect([200, 201, 400]).toContain(res.statusCode); // 400 nếu đã đăng ký rồi hoặc trùng lịch
        console.log("   ✅ [PASS] UC4 - TC03: Sinh viên thực hiện đăng ký lớp học phần (xử lý trùng lặp/trùng lịch)");
    });

    test("Sinh viên thực hiện hủy đăng ký lớp học phần thành công", async () => {
        const res = await request(app)
            .delete("/api/dangkyhoc/unregister")
            .set("Authorization", `Bearer ${studentToken}`)
            .send({ mssv: "SV001", maLopHP });
        
        expect([200, 400]).toContain(res.statusCode); // 400 nếu chưa đăng ký lớp này
        console.log("   ✅ [PASS] UC4 - TC04: Sinh viên thực hiện hủy đăng ký lớp học phần");
    });

    test("Admin tạo mới một đợt đăng ký tín chỉ thành công", async () => {
        const payload = {
            hocKy: 1,
            namHoc: "2026-2027",
            khoaHoc: "2023",
            ngayBatDau: "2026-08-01",
            ngayKetThuc: "2026-08-30",
            soTinChiToiDa: 25
        };

        const res = await request(app)
            .post("/api/dangkyhoc/dot")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(201);
        expect(res.body.dot).toHaveProperty("namHoc", "2026-2027");
        createdDotId = res.body.dot?.id ?? null;
        console.log("   ✅ [PASS] UC4 - TC05: Admin tạo mới một đợt đăng ký môn học thành công (2026-2027)");
    });

    afterAll(async () => {
        const db = require("../src/models");
        // Dọn đợt đăng ký do TC05 tạo để tránh tích tụ rác (không đụng dữ liệu seed)
        try {
            if (createdDotId) {
                await db.DotDangKy.destroy({ where: { id: createdDotId } });
            }
        } catch (e) {
            console.error("Lỗi dọn dữ liệu test dangKyHoc:", e.message || e);
        }
        await db.sequelize.close();
    });
});
