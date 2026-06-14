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

    test("Chặn khóa tài khoản Admin", async () => {
        // ID 1 là ID của tài khoản Admin được tạo trong seed
        const res = await request(app)
            .put("/api/admin/accounts/1/status")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("Không thể khóa tài khoản Admin");
        console.log("   ✅ [PASS] UC1 - TC06: Chặn khóa tài khoản Admin");
    });

    test("Chặn tự xóa tài khoản của chính mình", async () => {
        // Tài khoản admin hiện tại đăng nhập có ID = 1
        const res = await request(app)
            .delete("/api/admin/accounts/1")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("Không thể tự xóa tài khoản của chính mình");
        console.log("   ✅ [PASS] UC1 - TC07: Chặn tự xóa tài khoản của chính mình");
    });

    test("Chặn xóa tài khoản Sinh viên đã có dữ liệu đăng ký hoặc điểm", async () => {
        const db = require("../src/models");
        const svAccount = await db.Account.findOne({ where: { tenTaiKhoan: "sv001" } });
        expect(svAccount).not.toBeNull();

        const res = await request(app)
            .delete(`/api/admin/accounts/${svAccount.id}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("Không thể xóa tài khoản sinh viên đã có dữ liệu đăng ký hoặc điểm học tập");
        console.log("   ✅ [PASS] UC1 - TC08: Chặn xóa tài khoản Sinh viên đã có dữ liệu đăng ký/điểm");
    });

    test("Chặn xóa tài khoản Giảng viên đã có dữ liệu giảng dạy", async () => {
        const db = require("../src/models");
        const gvAccount = await db.Account.findOne({ where: { tenTaiKhoan: "gv001" } });
        expect(gvAccount).not.toBeNull();

        const res = await request(app)
            .delete(`/api/admin/accounts/${gvAccount.id}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("Không thể xóa tài khoản giảng viên đã có dữ liệu giảng dạy");
        console.log("   ✅ [PASS] UC1 - TC08b: Chặn xóa tài khoản Giảng viên đã có dữ liệu giảng dạy");
    });

    test("Tạo tài khoản nháp mới và xóa thành công", async () => {
        // 1. Tạo tài khoản SV nháp
        const createRes = await request(app)
            .post("/api/admin/accounts")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                tenTaiKhoan: "svtest_temp_delete",
                matKhau: "123456",
                vaiTro: "SinhVien",
                sinhVien: {
                    mssv: "SV_TEMP_DEL",
                    hoTen: "Sinh Vien Nhap Xoa",
                    lop: "CNTT-Test",
                    khoaHoc: "2023",
                    maNganh: "CNTT"
                }
            });
        
        expect(createRes.statusCode).toBe(201);
        const createdId = createRes.body.account.id;

        // 2. Xóa tài khoản SV vừa tạo
        const deleteRes = await request(app)
            .delete(`/api/admin/accounts/${createdId}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(deleteRes.statusCode).toBe(200);
        expect(deleteRes.body.message).toContain("thành công");

        // 3. Kiểm tra xem đã thực sự bị xóa khỏi DB chưa
        const db = require("../src/models");
        const account = await db.Account.findByPk(createdId);
        expect(account).toBeNull();
        const student = await db.SinhVien.findOne({ where: { accountID: createdId } });
        expect(student).toBeNull();

        console.log("   ✅ [PASS] UC1 - TC09: Tạo tài khoản nháp mới và xóa thành công");
    });

    test("Chặn xóa tài khoản Admin gốc (Root Admin)", async () => {
        // 1. Tạo tài khoản Admin thứ hai (admin2)
        const createRes = await request(app)
            .post("/api/admin/accounts")
            .set("Authorization", `Bearer ${adminToken}`)
            .send({
                tenTaiKhoan: "admin2_temp",
                matKhau: "123456",
                vaiTro: "Admin"
            });
        
        expect(createRes.statusCode).toBe(201);
        const admin2Id = createRes.body.account.id;

        // 2. Đăng nhập bằng admin2 để lấy token
        const loginRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin2_temp", matKhau: "123456" });
        expect(loginRes.statusCode).toBe(200);
        const admin2Token = loginRes.body.token;

        // 3. Admin2 cố xóa Admin gốc (ID: 1)
        const deleteRootRes = await request(app)
            .delete("/api/admin/accounts/1")
            .set("Authorization", `Bearer ${admin2Token}`);
        
        expect(deleteRootRes.statusCode).toBe(400);
        expect(deleteRootRes.body.message).toContain("Không thể xóa tài khoản Admin gốc của hệ thống");

        // 4. Admin gốc xóa dọn dẹp tài khoản admin2_temp vừa tạo
        const cleanAdmin2Res = await request(app)
            .delete(`/api/admin/accounts/${admin2Id}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(cleanAdmin2Res.statusCode).toBe(200);
        
        console.log("   ✅ [PASS] UC1 - TC10: Chặn xóa tài khoản Admin gốc (Root Admin)");
    });

    afterAll(async () => {
        const db = require("../src/models");
        await db.sequelize.close();
    });
});
