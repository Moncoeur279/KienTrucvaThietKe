// Mock Repository bằng factory để cô lập logic xếp lịch khỏi tầng database
// (factory tránh nạp module thật -> không khởi tạo kết nối Sequelize)
jest.mock("../../src/repository/LopHPRepository", () => ({
    findConflictRoom: jest.fn(),
    findConflictTeacher: jest.fn(),
}));

const LopHPRepository = require("../../src/repository/LopHPRepository");
const RoomConflictRule = require("../../src/services/schedulingRules/RoomConflictRule");
const TeacherConflictRule = require("../../src/services/schedulingRules/TeacherConflictRule");

beforeEach(() => {
    jest.clearAllMocks();
});

describe("UNIT TEST: Các Rule xếp lịch lớp học phần (Scheduling)", () => {
    describe("RoomConflictRule - Luật chống trùng phòng học", () => {
        let rule;
        beforeAll(() => { rule = new RoomConflictRule(); });

        const validData = {
            hocKy: 2, namHoc: "2025-2026", phongHoc: "A101",
            thu: 2, tietBatDau: 1, tietKetThuc: 3,
        };

        test("Chặn khi phòng học đã bị chiếm bởi lớp khác", async () => {
            LopHPRepository.findConflictRoom.mockResolvedValue({
                maLopHP: "LHP_A", maMH: "BAS1301", tietBatDau: 1, tietKetThuc: 3,
            });
            await expect(rule.validate(validData, null, null)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - ROOM01: Chặn khi trùng phòng học");
        });

        test("Cho phép khi phòng học còn trống", async () => {
            LopHPRepository.findConflictRoom.mockResolvedValue(null);
            await expect(rule.validate(validData, null, null)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - ROOM02: Cho phép khi phòng còn trống");
        });

        test("Bỏ qua kiểm tra khi không có thông tin phòng học", async () => {
            const noRoom = { ...validData, phongHoc: null };
            await rule.validate(noRoom, null, null);
            expect(LopHPRepository.findConflictRoom).not.toHaveBeenCalled();
            console.log("   ✅ [PASS] UNIT - ROOM03: Bỏ qua khi thiếu thông tin phòng");
        });

        test("Truyền excludeMaLopHP khi cập nhật lớp (không tự trùng chính nó)", async () => {
            LopHPRepository.findConflictRoom.mockResolvedValue(null);
            await rule.validate(validData, "LHP_SELF", null);
            expect(LopHPRepository.findConflictRoom).toHaveBeenCalledWith(
                expect.objectContaining({ excludeMaLopHP: "LHP_SELF" }),
                null
            );
            console.log("   ✅ [PASS] UNIT - ROOM04: Truyền excludeMaLopHP khi cập nhật");
        });
    });

    describe("TeacherConflictRule - Luật chống trùng lịch giảng viên", () => {
        let rule;
        beforeAll(() => { rule = new TeacherConflictRule(); });

        const validData = {
            hocKy: 2, namHoc: "2025-2026", maGV: "GV001",
            thu: 3, tietBatDau: 4, tietKetThuc: 6,
        };

        test("Chặn khi giảng viên đã có lịch dạy trùng giờ", async () => {
            LopHPRepository.findConflictTeacher.mockResolvedValue({
                maLopHP: "LHP_B", maMH: "INT1101", tietBatDau: 4, tietKetThuc: 6,
            });
            await expect(rule.validate(validData, null, null)).rejects.toMatchObject({ status: 400 });
            console.log("   ✅ [PASS] UNIT - TEACH01: Chặn khi trùng lịch giảng viên");
        });

        test("Cho phép khi giảng viên rảnh", async () => {
            LopHPRepository.findConflictTeacher.mockResolvedValue(null);
            await expect(rule.validate(validData, null, null)).resolves.toBeUndefined();
            console.log("   ✅ [PASS] UNIT - TEACH02: Cho phép khi giảng viên rảnh");
        });

        test("Bỏ qua kiểm tra khi chưa phân công giảng viên (maGV rỗng)", async () => {
            const noGV = { ...validData, maGV: null };
            await rule.validate(noGV, null, null);
            expect(LopHPRepository.findConflictTeacher).not.toHaveBeenCalled();
            console.log("   ✅ [PASS] UNIT - TEACH03: Bỏ qua khi chưa phân công giảng viên");
        });
    });
});
