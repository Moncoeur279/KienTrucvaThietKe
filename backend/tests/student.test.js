const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(90000);

describe("USE CASE 3: XEM ĐIỂM THI VÀ TỔNG HỢP KẾT QUẢ (STUDENT)", () => {
    let student1Token;
    let student2Token;

    beforeAll(async () => {
        const sv1Res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv001", matKhau: "123456" });
        student1Token = sv1Res.body.token;

        const sv2Res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv002", matKhau: "123456" });
        student2Token = sv2Res.body.token;
    });

    test("Sinh viên xem bảng điểm của chính mình thành công (GET /api/student/:mssv/scores)", async () => {
        const res = await request(app)
            .get("/api/student/SV001/scores")
            .set("Authorization", `Bearer ${student1Token}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("scores");
        expect(Array.isArray(res.body.scores)).toBe(true);
        console.log("   ✅ [PASS] UC3 - TC01: Sinh viên xem bảng điểm của chính mình thành công");
    });

    test("Sinh viên xem Khung chương trình đào tạo gợi ý thành công", async () => {
        const res = await request(app)
            .get("/api/student/curriculum")
            .set("Authorization", `Bearer ${student1Token}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("subjects");
        console.log("   ✅ [PASS] UC3 - TC02: Sinh viên xem các môn học được mở đăng ký theo chương trình đào tạo gợi ý thành công");
    });

    test("Bảo mật: Ngăn chặn sinh viên xem bảng điểm của sinh viên khác", async () => {
        // Sinh viên 2 cố tình xem điểm của Sinh viên 1
        const res = await request(app)
            .get("/api/student/SV001/scores")
            .set("Authorization", `Bearer ${student2Token}`);
        
        expect([400, 403]).toContain(res.statusCode);
        console.log("   ✅ [PASS] UC3 - TC03: Bảo mật - Ngăn chặn sinh viên xem bảng điểm của sinh viên khác");
    });

    afterAll(async () => {
        const db = require("../src/models");
        await db.sequelize.close();
    });
});
