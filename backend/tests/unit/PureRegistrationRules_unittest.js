const MaxCreditsRule = require("../../src/services/registrationRules/MaxCreditsRule");
const ClassCapacityRule = require("../../src/services/registrationRules/ClassCapacityRule");

// Helper: tạo bản ghi đăng ký giả lập có method toJSON() như Sequelize instance
function makeRegistered(soTinChi) {
    return {
        toJSON() {
            return { LopHP: { MonHoc: { soTinChi } } };
        },
    };
}

describe("UNIT TEST: Các Rule đăng ký thuần (không phụ thuộc DB)", () => {
    describe("ClassCapacityRule - Luật kiểm tra sĩ số lớp", () => {
        let rule;
        beforeAll(() => { rule = new ClassCapacityRule(); });

        test("Cho phép đăng ký khi lớp còn chỗ trống", async () => {
            const context = { lopHP: { siSoHienTai: 10, siSoToiDa: 50 } };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CAP01: Cho phép đăng ký khi lớp còn chỗ");
        });

        test("Chặn đăng ký khi lớp đã đủ sĩ số (siSoHienTai = siSoToiDa)", async () => {
            const context = { lopHP: { siSoHienTai: 50, siSoToiDa: 50 } };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({
                status: 400,
                message: "Lớp học phần đã đủ sĩ số.",
            });
            console.log("   ✅ [PASS] UNIT - CAP02: Chặn đăng ký khi lớp đủ sĩ số");
        });

        test("Chặn đăng ký khi sĩ số hiện tại vượt sĩ số tối đa", async () => {
            const context = { lopHP: { siSoHienTai: 51, siSoToiDa: 50 } };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - CAP03: Chặn đăng ký khi vượt sĩ số tối đa");
        });

        test("Bỏ qua kiểm tra khi không có thông tin lớp trong context", async () => {
            await expect(rule.validate("SV001", "LHP01", {})).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CAP04: Bỏ qua khi thiếu dữ liệu lớp");
        });
    });

    describe("MaxCreditsRule - Luật giới hạn số tín chỉ tối đa", () => {
        let rule;
        beforeAll(() => { rule = new MaxCreditsRule(); });

        test("Cho phép khi tổng tín chỉ trong giới hạn", async () => {
            const context = {
                lopHP: { MonHoc: { soTinChi: 3 } },
                activeDot: { soTinChiToiDa: 25 },
                registered: [makeRegistered(10), makeRegistered(5)], // đang có 15 TC
            };
            // 15 + 3 = 18 <= 25 -> hợp lệ
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CRED01: Cho phép khi tổng tín chỉ trong giới hạn");
        });

        test("Chặn khi vượt quá số tín chỉ tối đa", async () => {
            const context = {
                lopHP: { MonHoc: { soTinChi: 4 } },
                activeDot: { soTinChiToiDa: 25 },
                registered: [makeRegistered(20), makeRegistered(3)], // đang có 23 TC
            };
            // 23 + 4 = 27 > 25 -> chặn
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - CRED02: Chặn khi vượt quá số tín chỉ tối đa");
        });

        test("Cho phép đúng bằng ngưỡng tối đa (biên)", async () => {
            const context = {
                lopHP: { MonHoc: { soTinChi: 5 } },
                activeDot: { soTinChiToiDa: 25 },
                registered: [makeRegistered(20)], // đang có 20 TC
            };
            // 20 + 5 = 25 == 25 -> hợp lệ (không > 25)
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CRED03: Cho phép tại đúng ngưỡng giới hạn (biên)");
        });

        test("Bỏ qua kiểm tra khi đợt không cấu hình soTinChiToiDa", async () => {
            const context = {
                lopHP: { MonHoc: { soTinChi: 10 } },
                activeDot: { soTinChiToiDa: null },
                registered: [makeRegistered(20)],
            };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CRED04: Bỏ qua khi không giới hạn tín chỉ");
        });

        test("Bỏ qua khi thiếu dữ liệu context (lopHP/activeDot/registered)", async () => {
            await expect(rule.validate("SV001", "LHP01", {})).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - CRED05: Bỏ qua khi thiếu dữ liệu context");
        });
    });
});
