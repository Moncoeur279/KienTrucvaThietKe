const request = require("supertest");
const app = require("../src/server");

jest.setTimeout(30000);

describe("USE CASE 6: QUẢN LÝ MÔN HỌC VÀ CHƯƠNG TRÌNH ĐÀO TẠO (CURRICULUM)", () => {
    let adminToken;
    let maMH = "INT14" + Math.floor(Math.random() * 9000 + 1000); // Randomize subject code
    let khoaApDung = (2030 + Math.floor(Math.random() * 20)).toString(); // Randomize curriculum year to avoid conflicts
    let createdCtdtId = null;       // id CTĐT do TC04 tạo (để dọn)
    let addedSubjectToCtdt1 = false; // TC05 có thêm INT1101 vào CTĐT id=1 hay không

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
        createdCtdtId = res.body.ctdt?.id ?? null;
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
        if (res.statusCode === 200) addedSubjectToCtdt1 = true; // chỉ dọn nếu chính test này thêm vào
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

    test("Từ chối xóa chương trình đào tạo duy nhất của ngành học đang có sinh viên theo học", async () => {
        const res = await request(app)
            .delete("/api/admin/ctdt/1")
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(400);
        expect(res.body.message).toContain("Không thể xóa chương trình đào tạo duy nhất");
        console.log("   ✅ [PASS] UC6 - TC08: Từ chối xóa chương trình đào tạo duy nhất có sinh viên");
    });

    test("Cho phép xóa chương trình đào tạo của khóa chưa có sinh viên theo học", async () => {
        if (!createdCtdtId) return;
        const res = await request(app)
            .delete(`/api/admin/ctdt/${createdCtdtId}`)
            .set("Authorization", `Bearer ${adminToken}`);
        
        expect(res.statusCode).toBe(200);
        expect(res.body.message).toContain("Xóa chương trình đào tạo thành công");
        createdCtdtId = null; // Set to null so afterAll does not try to delete again
        console.log("   ✅ [PASS] UC6 - TC09: Cho phép xóa chương trình đào tạo của khóa chưa có sinh viên");
    });

    afterAll(async () => {
        const db = require("../src/models");
        // Dọn dữ liệu test đã tạo để tránh tích tụ rác trong DB
        try {
            // Gỡ liên kết tiên quyết + môn học do test tạo (phòng khi TC07 không chạy)
            await db.MonHocTienQuyet.destroy({ where: { maMH } });
            await db.MonHoc.destroy({ where: { maMH } });

            // Xóa CTĐT do TC04 tạo (kèm chi tiết)
            if (createdCtdtId) {
                await db.ChiTietChuongTrinh.destroy({ where: { chuongTrinhID: createdCtdtId } });
                await db.ChuongTrinhDaoTao.destroy({ where: { id: createdCtdtId } });
            }

            // Gỡ môn INT1101 mà TC05 đã thêm vào CTĐT id=1 (chỉ khi chính test này thêm)
            if (addedSubjectToCtdt1) {
                await db.ChiTietChuongTrinh.destroy({ where: { chuongTrinhID: 1, maMH: "INT1101" } });
            }
        } catch (e) {
            console.error("Lỗi dọn dữ liệu test curriculum:", e.message || e);
        }
        await db.sequelize.close();
    });
});
