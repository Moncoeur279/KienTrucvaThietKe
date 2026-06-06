const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 1: QUẢN LÝ TÀI KHOẢN VÀ PHÂN QUYỀN (AUTH)", () => {
    let adminToken;
    let studentToken;

    // Lấy token trước khi chạy test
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

    test("Đăng nhập thành công với tài khoản Admin hợp lệ", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "admin123" });
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("token");
        expect(res.body.user).toHaveProperty("vaiTro", "Admin");
        console.log("   ✅ [PASS] UC1 - TC01: Đăng nhập thành công với tài khoản Admin hợp lệ");
    });
 
    test("Đăng nhập thất bại khi sai mật khẩu", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "wrongpassword" });
        
        expect(res.statusCode).toBe(401);
        expect(res.body).toHaveProperty("message");
        console.log("   ✅ [PASS] UC1 - TC02: Đăng nhập thất bại khi sai mật khẩu");
    });
 
    test("Đăng nhập thất bại khi để trống thông tin", async () => {
        const res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "" });
        
        expect(res.statusCode).toBe(400);
        console.log("   ✅ [PASS] UC1 - TC03: Đăng nhập thất bại khi để trống thông tin");
    });
 
    test("Lấy thông tin tài khoản hiện tại thành công (GET /api/auth/me)", async () => {
        const res = await request(app)
            .get("/api/auth/me")
            .set("Authorization", `Bearer ${studentToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.user).toHaveProperty("mssv", "SV001");
        console.log("   ✅ [PASS] UC1 - TC04: Lấy thông tin tài khoản hiện tại thành công");
    });
 
    test("Chặn truy cập API Admin đối với tài khoản Sinh viên (Phân quyền)", async () => {
        // Sinh viên cố truy cập api lấy tất cả danh sách tài khoản của Admin
        const res = await request(app)
            .get("/api/admin/accounts")
            .set("Authorization", `Bearer ${studentToken}`);
        
        expect(res.statusCode).toBe(403); 
        console.log("   ✅ [PASS] UC1 - TC05: Chặn truy cập API Admin đối với tài khoản Sinh viên (Phân quyền)");
    });

    afterAll(async () => {
        const db = require("../src/models");
        await db.sequelize.close();
    });
});
