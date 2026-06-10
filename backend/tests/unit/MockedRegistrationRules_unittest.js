// Mock Repository bằng factory để cô lập logic rule khỏi tầng database
// (factory tránh nạp module thật -> không khởi tạo kết nối Sequelize)
jest.mock("../../src/repository/DangKyHocRepository", () => ({
    checkRegistration: jest.fn(),
    checkSameSubjectInSemester: jest.fn(),
    findClassByMaLopHP: jest.fn(),
    getPrerequisites: jest.fn(),
    getPassedSubjects: jest.fn(),
    getRegisteredClasses: jest.fn(),
}));

const DangKyHocRepository = require("../../src/repository/DangKyHocRepository");
const ClassExistsRule = require("../../src/services/registrationRules/ClassExistsRule");
const AlreadyRegisteredRule = require("../../src/services/registrationRules/AlreadyRegisteredRule");
const PrerequisitesRule = require("../../src/services/registrationRules/PrerequisitesRule");
const ScheduleConflictRule = require("../../src/services/registrationRules/ScheduleConflictRule");

beforeEach(() => {
    jest.clearAllMocks();
});

describe("UNIT TEST: Các Rule đăng ký có mock Repository", () => {
    describe("ClassExistsRule - Luật kiểm tra lớp tồn tại & thuộc đợt", () => {
        let rule;
        beforeAll(() => { rule = new ClassExistsRule(); });

        test("Ném lỗi 404 khi không tìm thấy lớp học phần", async () => {
            DangKyHocRepository.findClassByMaLopHP.mockResolvedValue(null);
            await expect(rule.validate("SV001", "LHP_X", {})).rejects.toMatchObject({ status: 404 });
            console.log("   ✅ [PASS] UNIT - EXIST01: Ném 404 khi lớp không tồn tại");
        });

        test("Ném lỗi 400 khi lớp không thuộc đợt đăng ký hiện tại", async () => {
            DangKyHocRepository.findClassByMaLopHP.mockResolvedValue({
                maLopHP: "LHP01", hocKy: 1, namHoc: "2024-2025",
            });
            const context = { activeDot: { hocKy: 2, namHoc: "2025-2026" } };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - EXIST02: Ném 400 khi lớp không thuộc đợt hiện tại");
        });

        test("Gán lopHP vào context khi hợp lệ", async () => {
            const lopHP = { maLopHP: "LHP01", hocKy: 2, namHoc: "2025-2026" };
            DangKyHocRepository.findClassByMaLopHP.mockResolvedValue(lopHP);
            const context = { activeDot: { hocKy: 2, namHoc: "2025-2026" } };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            expect(context.lopHP).toBe(lopHP);
            console.log("   ✅ [PASS] UNIT - EXIST03: Gán lopHP vào context khi hợp lệ");
        });
    });

    describe("AlreadyRegisteredRule - Luật chống đăng ký trùng", () => {
        let rule;
        beforeAll(() => { rule = new AlreadyRegisteredRule(); });

        test("Ném lỗi khi đã đăng ký đúng lớp này rồi", async () => {
            DangKyHocRepository.checkRegistration.mockResolvedValue({ id: 1 });
            await expect(rule.validate("SV001", "LHP01", {})).rejects.toMatchObject({
                status: 400,
                message: "Bạn đã đăng ký lớp này rồi.",
            });
            console.log("   ✅ [PASS] UNIT - DUP01: Chặn khi đã đăng ký đúng lớp này");
        });

        test("Ném lỗi khi đã đăng ký môn này ở lớp khác trong cùng học kỳ", async () => {
            DangKyHocRepository.checkRegistration.mockResolvedValue(null);
            DangKyHocRepository.checkSameSubjectInSemester.mockResolvedValue({ id: 2 });
            const context = { lopHP: { maMH: "BAS1301", hocKy: 2, namHoc: "2025-2026" } };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - DUP02: Chặn khi trùng môn ở lớp khác cùng học kỳ");
        });

        test("Cho phép khi chưa đăng ký lớp và chưa trùng môn", async () => {
            DangKyHocRepository.checkRegistration.mockResolvedValue(null);
            DangKyHocRepository.checkSameSubjectInSemester.mockResolvedValue(null);
            const context = { lopHP: { maMH: "BAS1301", hocKy: 2, namHoc: "2025-2026" } };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - DUP03: Cho phép khi không trùng lặp");
        });
    });

    describe("PrerequisitesRule - Luật kiểm tra môn tiên quyết", () => {
        let rule;
        beforeAll(() => { rule = new PrerequisitesRule(); });

        test("Cho phép khi môn không có tiên quyết", async () => {
            DangKyHocRepository.getPrerequisites.mockResolvedValue([]);
            const context = { lopHP: { maMH: "BAS1301" } };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - PRE01: Cho phép khi không có môn tiên quyết");
        });

        test("Chặn khi chưa đạt môn tiên quyết", async () => {
            DangKyHocRepository.getPrerequisites.mockResolvedValue([{ maMHTienQuyet: "INT1101" }]);
            DangKyHocRepository.getPassedSubjects.mockResolvedValue([
                { LopHP: { maMH: "MAT1001" } }, // chưa có INT1101
            ]);
            const context = { lopHP: { maMH: "INT1102" } };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - PRE02: Chặn khi chưa đạt môn tiên quyết");
        });

        test("Cho phép khi đã đạt tất cả môn tiên quyết", async () => {
            DangKyHocRepository.getPrerequisites.mockResolvedValue([{ maMHTienQuyet: "INT1101" }]);
            DangKyHocRepository.getPassedSubjects.mockResolvedValue([
                { LopHP: { maMH: "INT1101" } },
            ]);
            const context = { lopHP: { maMH: "INT1102" } };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - PRE03: Cho phép khi đã đạt môn tiên quyết");
        });
    });

    describe("ScheduleConflictRule - Luật chống trùng lịch học", () => {
        let rule;
        beforeAll(() => { rule = new ScheduleConflictRule(); });

        test("Chặn khi lớp mới trùng lịch với lớp đã đăng ký (cùng thứ, giao tiết)", async () => {
            DangKyHocRepository.getRegisteredClasses.mockResolvedValue([
                { LopHP: { maLopHP: "LHP_A", thu: 2, tietBatDau: 1, tietKetThuc: 3, MonHoc: { tenMH: "Toán" } } },
            ]);
            const context = {
                lopHP: { thu: 2, tietBatDau: 2, tietKetThuc: 4 }, // giao với tiết 1-3
                activeDot: { hocKy: 2, namHoc: "2025-2026" },
            };
            await expect(rule.validate("SV001", "LHP01", context)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - SCH01: Chặn khi trùng lịch (giao tiết cùng thứ)");
        });

        test("Cho phép khi cùng thứ nhưng tiết không giao nhau", async () => {
            DangKyHocRepository.getRegisteredClasses.mockResolvedValue([
                { LopHP: { maLopHP: "LHP_A", thu: 2, tietBatDau: 1, tietKetThuc: 3 } },
            ]);
            const context = {
                lopHP: { thu: 2, tietBatDau: 4, tietKetThuc: 6 }, // sau tiết 3, không giao
                activeDot: { hocKy: 2, namHoc: "2025-2026" },
            };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - SCH02: Cho phép khi tiết không giao nhau");
        });

        test("Cho phép khi khác thứ trong tuần", async () => {
            DangKyHocRepository.getRegisteredClasses.mockResolvedValue([
                { LopHP: { maLopHP: "LHP_A", thu: 3, tietBatDau: 1, tietKetThuc: 3 } },
            ]);
            const context = {
                lopHP: { thu: 2, tietBatDau: 1, tietKetThuc: 3 }, // khác thứ
                activeDot: { hocKy: 2, namHoc: "2025-2026" },
            };
            await expect(rule.validate("SV001", "LHP01", context)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - SCH03: Cho phép khi khác thứ");
        });

        test("Lưu danh sách lớp đã đăng ký vào context.registered", async () => {
            const registered = [{ LopHP: { maLopHP: "LHP_A", thu: 5, tietBatDau: 1, tietKetThuc: 2 } }];
            DangKyHocRepository.getRegisteredClasses.mockResolvedValue(registered);
            const context = {
                lopHP: { thu: 2, tietBatDau: 1, tietKetThuc: 3 },
                activeDot: { hocKy: 2, namHoc: "2025-2026" },
            };
            await rule.validate("SV001", "LHP01", context);
            expect(context.registered).toBe(registered);
            console.log("   ✅ [PASS] UNIT - SCH04: Lưu danh sách đã đăng ký vào context");
        });
    });
});
