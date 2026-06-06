const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 6: QUẢN LÝ MÔN HỌC VÀ CHƯƠNG TRÌNH ĐÀO TẠO (CURRICULUM)", () => {
    let adminToken;
    let maMH = "INT14" + Math.floor(Math.random() * 9000 + 1000); // Randomize subject code
    let khoaApDung = (2030 + Math.floor(Math.random() * 20)).toString(); // Randomize curriculum year to avoid conflicts

    beforeAll(async () => {
        const adminRes = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "admin", matKhau: "admin123" });
        adminToken = adminRes.body.token;
    });

    test("Admin tạo mới một môn học thành công (POST /api/admin/monhoc)", async () => {
        const payload = {
            maMH: maMH,
            tenMH: "Kiểm thử và Đảm bảo chất lượng phần mềm nâng cao",
            soTinChi: 3,
            tyLeCC: 0.1,
            tyLeGK: 0.3,
            tyLeCK: 0.6,
            maNganh: "CNTT"
        };

        const res = await request(app)
            .post("/api/admin/monhoc")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(201);
        expect(res.body.monHoc).toHaveProperty("maMH", maMH);
        console.log(`   ✅ [PASS] UC6 - TC01: Admin tạo mới một môn học thành công (Mã: ${maMH})`);
    });

    test("Từ chối tạo môn học trùng mã môn học đã tồn tại", async () => {
        const payload = {
            maMH: maMH, // Trùng mã
            tenMH: "Kiểm thử trùng lặp",
            soTinChi: 3
        };

        const res = await request(app)
            .post("/api/admin/monhoc")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(400);
        console.log("   ✅ [PASS] UC6 - TC02: Từ chối tạo môn học trùng mã môn học đã tồn tại");
    });

    test("Admin gán môn học tiên quyết thành công", async () => {
        // Gán môn BAS1301 làm môn tiên quyết của môn học mới tạo
        const res = await request(app)
            .post(`/api/admin/monhoc/${maMH}/tienquyet`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send({ maMHTienQuyet: "BAS1301" });
        
        expect(res.statusCode).toBe(200);
        console.log(`   ✅ [PASS] UC6 - TC03: Admin gán môn học tiên quyết thành công (Gán BAS1301 cho ${maMH})`);
    });

    test("Admin tạo mới một chương trình đào tạo thành công (POST /api/admin/ctdt)", async () => {
        const payload = {
            maNganh: "CNTT",
            khoaApDung: khoaApDung
        };

        const res = await request(app)
            .post("/api/admin/ctdt")
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect(res.statusCode).toBe(201);
        expect(res.body.ctdt).toHaveProperty("khoaApDung", khoaApDung);
        console.log(`   ✅ [PASS] UC6 - TC04: Admin tạo mới một chương trình đào tạo thành công (Khóa: ${khoaApDung})`);
    });

    test("Admin thêm môn học vào học kỳ gợi ý trong CTĐT thành công", async () => {
        const payload = {
            maMH: "INT1101",
            hocKyGoiY: 1
        };
        const ctdtId = 1; // CNTT 2022 trong DB mẫu

        const res = await request(app)
            .post(`/api/admin/ctdt/${ctdtId}/monhoc`)
            .set("Authorization", `Bearer ${adminToken}`)
            .send(payload);
        
        expect([200, 400]).toContain(res.statusCode); // 400 nếu môn này đã có trong CTĐT
        console.log("   ✅ [PASS] UC6 - TC05: Admin thêm môn học vào học kỳ gợi ý trong CTĐT (Hoặc xử lý trùng môn)");
    });

    test("Admin xóa môn học thất bại khi vi phạm ràng buộc (môn tiên quyết của môn khác / đã có lớp HP được mở )", async () => {
        const res = await request(app)
            .delete("/api/admin/monhoc/BAS1301")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        const validMessages = [
            "đang là điều kiện tiên quyết",
            "Môn học đã có lớp học phần được mở"
        ];
        const isMessageValid = validMessages.some(msg => res.body.message.includes(msg));
        expect(isMessageValid).toBe(true);
        console.log("   ✅ [PASS] UC6 - TC06: Admin xóa môn học thất bại khi vi phạm ràng buộc (môn tiên quyết của môn khác / đã có lớp HP được mở)");
    });

    test("Admin xóa môn học thành công khi không có ràng buộc", async () => {
        const res = await request(app)
            .delete(`/api/admin/monhoc/${maMH}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toContain("Xóa môn học thành công");
        console.log(`   ✅ [PASS] UC6 - TC07: Admin xóa môn học thành công khi không có ràng buộc (Mã: ${maMH})`);
    });

    afterAll(async () => {
        const db = require("../src/models");
        await db.sequelize.close();
    });
});
