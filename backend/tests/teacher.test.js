const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 2: CẬP NHẬT ĐIỂM THI (TEACHER)", () => {
    let teacherToken;
    let studentToken;
    let maLopHP = "LHP251INT110101"; // Lớp Tin học cơ sở kỳ 1 năm 2025-2026 trong DB mẫu
    let studentMSSV = "SV001"; 

    beforeAll(async () => {
        // Đăng nhập tài khoản Giảng viên GV001
        const teacherRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "gv001", matKhau: "123456" });
        teacherToken = teacherRes.body.token;

        const studentRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv001", matKhau: "123456" });
        studentToken = studentRes.body.token;
    });

    test("Giảng viên lấy danh sách lớp học phần giảng dạy thành công", async () => {
        const res = await request(app)
            .get("/api/teacher/my-classes")
            .set("Authorization", `Bearer ${teacherToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(Array.isArray(res.body.classes)).toBe(true);
        if (res.body.classes && res.body.classes.length > 0) {
            const activeClass = res.body.classes.find(c => c.siSoHienTai > 0 && c.maLopHP !== "LHP999TEST01");
            if (activeClass) {
                maLopHP = activeClass.maLopHP;
            } else {
                const nonTestClass = res.body.classes.find(c => c.maLopHP !== "LHP999TEST01");
                if (nonTestClass) {
                    maLopHP = nonTestClass.maLopHP;
                } else {
                    maLopHP = res.body.classes[0].maLopHP;
                }
            }
        }
        console.log("   ✅ [PASS] UC2 - TC01: Giảng viên lấy danh sách lớp học phần giảng dạy thành công");
    });

    test("Giảng viên lấy danh sách sinh viên trong lớp học phần thành công", async () => {
        const res = await request(app)
            .get(`/api/teacher/class/${maLopHP}/students`)
            .set("Authorization", `Bearer ${teacherToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("students");
        expect(Array.isArray(res.body.students)).toBe(true);
        if (res.body.students && res.body.students.length > 0) {
            studentMSSV = res.body.students[0].mssv;
        }
        console.log("   ✅ [PASS] UC2 - TC02: Giảng viên lấy danh sách sinh viên trong lớp học phần thành công");
    });

    test("Giảng viên nhập điểm thành công cho sinh viên", async () => {
        const payload = {
            scores: [
                {
                    mssv: studentMSSV,
                    diemCC: 9.0,
                    diemGK: 8.5,
                    diemCK: 7.0
                }
            ]
        };

        const res = await request(app)
            .put(`/api/teacher/class/${maLopHP}/scores`)
            .set("Authorization", `Bearer ${teacherToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(200);
        expect(res.body).toHaveProperty("message", "Đã cập nhật điểm cho 1 sinh viên.");
        console.log("   ✅ [PASS] UC2 - TC03: Giảng viên nhập điểm thành công cho sinh viên (CC=9.0, GK=8.5, CK=7.0)");
    });

    test("Từ chối nhập điểm không hợp lệ (điểm thi > 10)", async () => {
        const payload = {
            scores: [
                {
                    mssv: studentMSSV,
                    diemCC: 11.0, // Không hợp lệ
                    diemGK: 8.0,
                    diemCK: 7.0
                }
            ]
        };

        const res = await request(app)
            .put(`/api/teacher/class/${maLopHP}/scores`)
            .set("Authorization", `Bearer ${teacherToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(400);
        console.log("   ✅ [PASS] UC2 - TC04: Từ chối nhập điểm không hợp lệ (điểm thi > 10)");
    });

    test("Chặn Sinh viên cố tình sửa điểm qua API", async () => {
        const payload = {
            scores: [
                { mssv: studentMSSV, diemCC: 10.0 }
            ]
        };

        const res = await request(app)
            .put(`/api/teacher/class/${maLopHP}/scores`)
            .set("Authorization", `Bearer ${studentToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(403); 
        console.log("   ✅ [PASS] UC2 - TC05: Chặn Sinh viên cố tình sửa điểm qua API (Bảo mật)");
    });

    afterAll(async () => {
        const db = require("../src/models");
        await db.sequelize.close();
    });
});
