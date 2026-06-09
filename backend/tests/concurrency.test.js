const request = require("supertest");
const app = require("../src/server");
const db = require("../src/models");

jest.setTimeout(30000);

describe("CONCURRENCY TEST: RACE CONDITION PREVENTION", () => {
    let student1Token;
    let student2Token;
    let maLopHP = "LHP252BAS130201";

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

    test("Hai sinh viên cùng đăng ký lớp học chỉ còn 1 slot -> chỉ 1 SV thành công", async () => {
        // 1. Dọn dẹp đăng ký cũ nếu có
        await db.DangKyHoc.destroy({ where: { maLopHP, mssv: ["SV001", "SV002"] } });
        await db.Diem.destroy({ where: { maLopHP, mssv: ["SV001", "SV002"] } });

        // 2. Thiết lập sĩ số hiện tại = 0, sĩ số tối đa = 1
        await db.LopHP.update({ siSoHienTai: 0, siSoToiDa: 1 }, { where: { maLopHP } });

        // 3. Gửi đồng thời 2 request đăng ký
        const [res1, res2] = await Promise.all([
            request(app)
                .post("/api/dangkyhoc/register")
                .set("Authorization", `Bearer ${student1Token}`)
                .send({ mssv: "SV001", maLopHP }),
            request(app)
                .post("/api/dangkyhoc/register")
                .set("Authorization", `Bearer ${student2Token}`)
                .send({ mssv: "SV002", maLopHP }),
        ]);

        console.log("Response 1 status:", res1.statusCode, res1.body);
        console.log("Response 2 status:", res2.statusCode, res2.body);

        // 4. Kiểm chứng kết quả
        // Một request phải thành công (200/201), một request phải thất bại (400) do đủ sĩ số
        const statusCodes = [res1.statusCode, res2.statusCode];
        
        // Let's expect that one response was success (status 200 or 201) and one was 400
        const hasSuccess = statusCodes.includes(200) || statusCodes.includes(201);
        const hasCapacityError = statusCodes.includes(400);

        expect(hasSuccess).toBe(true);
        expect(hasCapacityError).toBe(true);

        // 5. Kiểm tra sĩ số thực tế trong DB
        const updatedClass = await db.LopHP.findByPk(maLopHP);
        expect(updatedClass.siSoHienTai).toBe(1);

        // 6. Kiểm tra số lượng bản ghi đăng ký trong DB
        const regCount = await db.DangKyHoc.count({ where: { maLopHP, mssv: ["SV001", "SV002"] } });
        expect(regCount).toBe(1);
    });

    afterAll(async () => {
        // Dọn dẹp
        await db.DangKyHoc.destroy({ where: { maLopHP, mssv: ["SV001", "SV002"] } });
        await db.Diem.destroy({ where: { maLopHP, mssv: ["SV001", "SV002"] } });
        await db.LopHP.update({ siSoHienTai: 0, siSoToiDa: 50 }, { where: { maLopHP } });
        await db.sequelize.close();
    });
});
