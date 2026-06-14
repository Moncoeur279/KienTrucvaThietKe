const request = require("supertest");
const app = require("../src/server");
const db = require("../src/models");
const { Op } = require("sequelize");

jest.setTimeout(45000);

describe("CONCURRENCY TEST: RACE CONDITION PREVENTION", () => {
    let student1Token;
    let student2Token;
    let maLopHP = "LHP252BAS122601";

    let createdDotId = null;
    let originalDots = [];
    let originalClassData = null;

    beforeAll(async () => {
        // 1. Lưu thông tin lịch học hiện tại và đổi sang thứ 7 để tránh trùng lịch của sinh viên test
        const cls = await db.LopHP.findByPk(maLopHP);
        if (cls) {
            originalClassData = { 
                siSoHienTai: cls.siSoHienTai, 
                siSoToiDa: cls.siSoToiDa,
                thu: cls.thu,
                tietBatDau: cls.tietBatDau,
                tietKetThuc: cls.tietKetThuc
            };
            await db.LopHP.update({ thu: 7, tietBatDau: 1, tietKetThuc: 4 }, { where: { maLopHP } });
        }

        // 2. Đăng nhập 2 tài khoản sinh viên
        const sv1Res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv002", matKhau: "123456" });
        student1Token = sv1Res.body.token;

        const sv2Res = await request(app)
            .post("/api/auth/login")
            .send({ tenTaiKhoan: "sv003", matKhau: "123456" });
        student2Token = sv2Res.body.token;

        // 3. Tạm thời chuyển các đợt đăng ký đang mở khác thành kết thúc hôm qua để tránh chồng lấn
        const activeDots = await db.DotDangKy.findAll({
            where: {
                ngayBatDau: { [Op.lte]: db.sequelize.literal('GETDATE()') },
                ngayKetThuc: { [Op.gte]: db.sequelize.literal('GETDATE()') }
            }
        });
        originalDots = activeDots.map(d => ({ id: d.id, ngayKetThuc: d.ngayKetThuc }));

        for (const dot of originalDots) {
            await db.DotDangKy.update(
                { ngayKetThuc: new Date(Date.now() - 24 * 3600 * 1000) },
                { where: { id: dot.id } }
            );
        }

        // 4. Tạo một đợt đăng ký tạm thời đang hoạt động khớp với lớp học phần học kỳ 2 năm 2025-2026, khóa 2022
        const newDot = await db.DotDangKy.create({
            hocKy: 2,
            namHoc: "2025-2026",
            khoaHoc: "2022",
            ngayBatDau: new Date(Date.now() - 24 * 3600 * 1000),
            ngayKetThuc: new Date(Date.now() + 24 * 3600 * 1000),
            soTinChiToiDa: 25
        });
        createdDotId = newDot.id;
    });

    test("Hai sinh viên cùng đăng ký lớp học chỉ còn 1 slot -> chỉ 1 SV thành công", async () => {
        // 1. Dọn dẹp đăng ký cũ nếu có
        await db.DangKyHoc.destroy({ where: { maLopHP, mssv: ["SV002", "SV003"] } });
        await db.Diem.destroy({ where: { maLopHP, mssv: ["SV002", "SV003"] } });

        // 2. Thiết lập sĩ số hiện tại = 0, sĩ số tối đa = 1
        await db.LopHP.update({ siSoHienTai: 0, siSoToiDa: 1 }, { where: { maLopHP } });

        // 3. Gửi đồng thời 2 request đăng ký
        const [res1, res2] = await Promise.all([
            request(app)
                .post("/api/dangkyhoc/register")
                .set("Authorization", `Bearer ${student1Token}`)
                .send({ mssv: "SV002", maLopHP }),
            request(app)
                .post("/api/dangkyhoc/register")
                .set("Authorization", `Bearer ${student2Token}`)
                .send({ mssv: "SV003", maLopHP }),
        ]);

        console.log("Response 1 status:", res1.statusCode, res1.body);
        console.log("Response 2 status:", res2.statusCode, res2.body);

        // 4. Kiểm chứng kết quả
        const statusCodes = [res1.statusCode, res2.statusCode];
        const hasSuccess = statusCodes.includes(200) || statusCodes.includes(201);
        const hasCapacityError = statusCodes.includes(400);

        expect(hasSuccess).toBe(true);
        expect(hasCapacityError).toBe(true);

        // 5. Kiểm tra sĩ số thực tế trong DB
        const updatedClass = await db.LopHP.findByPk(maLopHP);
        expect(updatedClass.siSoHienTai).toBe(1);

        // 6. Kiểm tra số lượng bản ghi đăng ký trong DB
        const regCount = await db.DangKyHoc.count({ where: { maLopHP, mssv: ["SV002", "SV003"] } });
        expect(regCount).toBe(1);
    });

    afterAll(async () => {
        // Dọn dẹp
        try {
            await db.DangKyHoc.destroy({ where: { maLopHP, mssv: ["SV002", "SV003"] } });
            await db.Diem.destroy({ where: { maLopHP, mssv: ["SV002", "SV003"] } });
            
            if (originalClassData) {
                await db.LopHP.update(
                    { 
                        siSoHienTai: originalClassData.siSoHienTai, 
                        siSoToiDa: originalClassData.siSoToiDa,
                        thu: originalClassData.thu,
                        tietBatDau: originalClassData.tietBatDau,
                        tietKetThuc: originalClassData.tietKetThuc
                    },
                    { where: { maLopHP } }
                );
            } else {
                await db.LopHP.update({ siSoHienTai: 0, siSoToiDa: 50 }, { where: { maLopHP } });
            }

            if (createdDotId) {
                await db.DotDangKy.destroy({ where: { id: createdDotId } });
            }

            // Khôi phục các đợt đăng ký ban đầu
            for (const dot of originalDots) {
                await db.DotDangKy.update(
                    { ngayKetThuc: dot.ngayKetThuc },
                    { where: { id: dot.id } }
                );
            }
        } catch (e) {
            console.error("Lỗi sau khi chạy test concurrency:", e.message || e);
        }
        await db.sequelize.close();
    });
});
